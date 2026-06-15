import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API Key validation helper
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Correct sentences and provide stylistic analysis (with resilient model fallback options to avoid 503 congestion)
async function generateWithModelFallback(ai: GoogleGenAI, contents: string, systemInstruction: string, responseSchema: any) {
  const models = ["gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-flash-latest"];
  let lastError: any = null;

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`[Attempt ${attempt}/2] Requesting generation on model: ${model}`);
        const response = await ai.models.generateContent({
          model: model,
          contents: contents,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: responseSchema,
          }
        });
        if (response && response.text) {
          console.log(`Success with model ${model} on attempt ${attempt}`);
          return response;
        }
      } catch (error: any) {
        console.error(`Error on model ${model} (attempt ${attempt}):`, error.message || error);
        lastError = error;

        // Check if it's a request/structure error vs server-side congestion (503 / 429 / etc)
        const errorMsg = String(error.message || error || "").toLowerCase();
        const isTransient = 
          errorMsg.includes("503") || 
          errorMsg.includes("unavailable") || 
          errorMsg.includes("high demand") || 
          errorMsg.includes("spikes in demand") || 
          errorMsg.includes("rate limit") || 
          errorMsg.includes("429") ||
          errorMsg.includes("408") ||
          errorMsg.includes("timeout") ||
          errorMsg.includes("limit") ||
          errorMsg.includes("exhausted");

        if (!isTransient) {
          // If it's a grammar schema issue or a direct validation/API key issue, do not loop
          throw error;
        }
        
        // Sleep briefly before retrying or trying next model to give servers a brief moment to breathe
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }
  }

  throw lastError || new Error("All configured models are currently experiencing heavy query volume. Please try again shortly.");
}

app.post("/api/correct", async (req: express.Request, res: express.Response) => {
  try {
    const { text, tone, style } = req.body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      res.status(400).json({ error: "Text field is required and must be a non-empty string." });
      return;
    }

    const ai = getGeminiClient();

    const systemInstruction = 
      "You are a master editor, copywriter, and grammatical critic. " +
      "Your objective is to correct spelling, grammar, punctuation, and structural flaws in the user's text. " +
      "Additionally, tailor the writing to match the desired tone and style if provided. " +
      "Maintain the original meaning, facts, and intentions of the author, but improve readability, flow, and professional impact. " +
      "If the input is already flawless, set hasChanges to false and return identical correctedText. " +
      "Explain each key correction with helpful details in the corrections list.";

    let prompt = `Analyze and polish this text:\n\n"${text}"\n\n`;
    if (tone && tone !== "original") {
      prompt += `Please adjust the overall tone of the text to be: ${tone}.\n`;
    }
    if (style && style !== "original") {
      prompt += `Please apply a ${style} formatting and writing style (e.g., sentence complexity, vocabulary density).\n`;
    }

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        originalText: {
          type: Type.STRING,
          description: "The original text that was analyzed."
        },
        correctedText: {
          type: Type.STRING,
          description: "The fully corrected, edited, and tone-adjusted text output."
        },
        hasChanges: {
          type: Type.BOOLEAN,
          description: "True if corrections or adjustments were made; false if it was already optimal."
        },
        corrections: {
          type: Type.ARRAY,
          description: "Detailed step-by-step corrections.",
          items: {
            type: Type.OBJECT,
            properties: {
              original: {
                type: Type.STRING,
                description: "The specific faulty word, snippet, or phrase in the original text."
              },
              replacement: {
                type: Type.STRING,
                description: "The updated word, snippet, or blank string if deleted."
              },
              reason: {
                type: Type.STRING,
                description: "Explicit feedback on why this was corrected (e.g., 'Corrected spelling of completely', 'Swapped with formal vocabulary to raise professionalism')."
              },
              type: {
                type: Type.STRING,
                description: "The change category: 'grammar' | 'spelling' | 'punctuation' | 'style' | 'tone' | 'other'."
              }
            },
            required: ["original", "replacement", "reason", "type"]
          }
        },
        overallAnalysis: {
          type: Type.STRING,
          description: "Comprehensive summary of text strengths, clarity improvements, and vocabulary highlights."
        },
        readabilityScore: {
          type: Type.INTEGER,
          description: "Score representing updated reading ease from 0 (exceedingly difficult) to 100 (extremely simple)."
        },
        toneDetected: {
          type: Type.STRING,
          description: "The dominant vocal tone analyzed in the original input text."
        },
        styleSuggestions: {
          type: Type.ARRAY,
          description: "Other expert style recommendations the author should carry forward.",
          items: { type: Type.STRING }
                    },
                    vibeRating: {
                      type: Type.OBJECT,
                      description: "Polishing scores out of 5 stars.",
                      properties: {
                        clarity: { type: Type.INTEGER, description: "Degree of immediate comprehension (1 to 5)" },
                        professionalism: { type: Type.INTEGER, description: "Adherence to professional/industry standards (1 to 5)" },
                        engagement: { type: Type.INTEGER, description: "Rhetorical impact, engagement, and power of expression (1 to 5)" }
                      },
                      required: ["clarity", "professionalism", "engagement"]
                    }
                  },
                  required: [
                    "originalText",
                    "correctedText",
                    "hasChanges",
                    "corrections",
                    "overallAnalysis",
                    "readabilityScore",
                    "toneDetected",
                    "styleSuggestions",
                    "vibeRating"
                  ]
                };

    const response = await generateWithModelFallback(ai, prompt, systemInstruction, responseSchema);

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response received from the AI model.");
    }

    const data = JSON.parse(resultText);
    res.json(data);
  } catch (error: any) {
    console.error("AI correction error details:", error);
    res.status(500).json({
      error: error.message || "An internal error occurred during text analysis."
    });
  }
});

// Setup Vite & static site delivery
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
