export interface HighlightCorrection {
  original: string;
  replacement: string;
  reason: string;
  type: "grammar" | "spelling" | "punctuation" | "style" | "tone" | "other";
  offset?: number;
}

export interface VibeRating {
  clarity: number; // 1 to 5
  professionalism: number; // 1 to 5
  engagement: number; // 1 to 5
}

export interface CorrectionResponse {
  originalText: string;
  correctedText: string;
  hasChanges: boolean;
  corrections: HighlightCorrection[];
  overallAnalysis: string;
  readabilityScore: number; // 0 to 100
  toneDetected: string;
  styleSuggestions: string[];
  vibeRating: VibeRating;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  originalText: string;
  correctedText: string;
  tone: string;
  style: string;
  response: CorrectionResponse;
}

export interface TextTemplate {
  name: string;
  description: string;
  text: string;
  tone: string;
  style: string;
}
