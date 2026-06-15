import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Trash2, 
  History, 
  BookOpen, 
  Download, 
  Copy, 
  Check, 
  HelpCircle, 
  ArrowRight, 
  RefreshCw, 
  Plus, 
  ChevronRight, 
  Sparkle,
  Type as FontIcon, 
  Heart,
  Undo
} from "lucide-react";
import { SAMPLE_TEMPLATES } from "./templates";
import { HistoryItem, CorrectionResponse } from "./types";
import ReviewMeters from "./components/ReviewMeters";
import TextDiffView from "./components/TextDiffView";
import CorrectionLog from "./components/CorrectionLog";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [selectedTone, setSelectedTone] = useState("professional");
  const [selectedStyle, setSelectedStyle] = useState("business");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Correction result
  const [currentResult, setCurrentResult] = useState<CorrectionResponse | null>(null);

  // Local storage history
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copiedText, setCopiedText] = useState(false);

  // Active tab inside results pane
  const [resultTab, setResultTab] = useState<"diff" | "coaching" | "metrics">("diff");

  // Load history from local storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("syntactic_ai_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Could not read correction history from LocalStorage", e);
    }
  }, []);

  // Sync to local storage
  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem("syntactic_ai_history", JSON.stringify(newHistory));
    } catch (e) {
      console.warn("Could not save to LocalStorage", e);
    }
  };

  // Perform AI grammar & style correction request
  const handleAnalyzeText = async (textToProcess = inputText, tone = selectedTone, style = selectedStyle) => {
    const trimmed = textToProcess.trim();
    if (!trimmed) {
      setError("Please put or paste some text first before launching analysis.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/correct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: trimmed,
          tone: tone,
          style: style,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to finalize sentence correction.");
      }

      const data: CorrectionResponse = await res.json();
      setCurrentResult(data);
      setResultTab("diff"); // Default back to comparative view on new load

      // Prepare history item
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substring(7),
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        originalText: trimmed,
        correctedText: data.correctedText,
        tone: tone,
        style: style,
        response: data
      };

      saveHistory([newItem, ...history.slice(0, 19)]); // Limit to 20 items max
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong. Let's try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadTemplate = (text: string, tone: string, style: string) => {
    setInputText(text);
    setSelectedTone(tone);
    setSelectedStyle(style);
    setError(null);
    setCurrentResult(null);
  };

  const clearEditor = () => {
    setInputText("");
    setCurrentResult(null);
    setError(null);
  };

  const copyRefinedText = () => {
    if (!currentResult) return;
    navigator.clipboard.writeText(currentResult.correctedText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Export as MD/TXT
  const handleExportFile = () => {
    if (!currentResult) return;
    const date = new Date().toISOString().slice(0, 10);
    const content = 
`# Syntactic AI Correction Report - ${date}
Tone Configuration: ${selectedTone.toUpperCase()}
Style Format: ${selectedStyle.toUpperCase()}

## Original Text Draft:
${currentResult.originalText}

## Refined Text:
${currentResult.correctedText}

## Overall AI Analysis:
${currentResult.overallAnalysis}

## Key Style Improvements:
${currentResult.styleSuggestions.map(s => `- ${s}`).join("\n")}

---
Enhanced with Syntactic AI. Quality Score: ${currentResult.readabilityScore}/100
`;

    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `syntactic-ai-polished-${date}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setInputText(item.originalText);
    setSelectedTone(item.tone);
    setSelectedStyle(item.style);
    setCurrentResult(item.response);
    setError(null);
  };

  const deleteHistoryItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const filtered = history.filter(item => item.id !== id);
    saveHistory(filtered);
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased" id="syntactic-app-root">
      {/* 1. Header Navigation - Clean Minimalism */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:px-12 shrink-0 z-10" id="app-header">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-xs">
            <span className="text-white font-bold text-lg">S</span>
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-slate-800">Syntactic AI</span>
            <span className="hidden sm:inline-block ml-3 px-2 py-0.5 bg-indigo-50 border border-indigo-100 rounded text-[10px] font-semibold text-indigo-700 uppercase tracking-wider">
              Live Grammar Coach & Writer
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <span className="text-xs text-slate-400 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded transition-colors select-none font-mono">
            Model: gemini-3.5-flash
          </span>
          <span className="h-5 w-px bg-slate-200"></span>
          <a 
            href="#templates-bank" 
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Templates</span>
          </a>
        </div>
      </header>

      {/* 2. Main Content Grid */}
      <main className="flex-grow flex flex-col xl:flex-row overflow-hidden max-w-[1700px] mx-auto w-full p-4 lg:p-6 gap-6" id="app-main">
        
        {/* Left Side: Writing Inputs & Draft Editor */}
        <section className="flex-1 flex flex-col space-y-6" id="left-workspace">
          
          {/* Header toolbar for Editor */}
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div className="space-y-0.5">
              <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <span>Compose your Draft</span>
                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md text-[10px] font-semibold border border-emerald-100 uppercase tracking-widest animate-pulse">
                  Ready for analysis
                </span>
              </h2>
              <p className="text-xs text-slate-500">Provide any text requiring grammatical, stylistic, or vocal adjustment.</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearEditor}
                disabled={!inputText}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-rose-600 disabled:opacity-40 disabled:hover:text-slate-500 disabled:hover:bg-white transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                title="Clear Draft Area"
                id="clear-draft-btn"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Core Interactive Workspace Box */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 flex flex-col overflow-hidden focus-within:border-indigo-400 transition-all flex-1 min-h-[380px]" id="draft-writer-box">
            
            {/* Tone Selection & Settings Area */}
            <div className="bg-slate-50 border-b border-slate-200 p-4 shrink-0 space-y-4" id="editor-configs">
              
              {/* Tone adjustments */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Choose Target Tone</span>
                  <span className="text-[11px] text-slate-400">Determines the attitude & voice of writing</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2" id="tone-options-group">
                  {[
                    { value: "professional", label: "🏢 Corporate", desc: "For business, emails, resume reviews" },
                    { value: "friendly", label: "🤝 Warm & Polite", desc: "Empathetic, inclusive, team-focused" },
                    { value: "confident", label: "🔥 Confident & Bold", desc: "Assertive, concise, persuasive pitch" },
                    { value: "casual", label: "🍕 Easygoing", desc: "Modern, colloquial, chatty vibes" },
                    { value: "academic", label: "🎓 Intellectual", desc: "Scholarly, structured, balanced review" },
                    { value: "creative", label: "🎨 Expressive", desc: "Evocative, descriptive, impactful flow" },
                  ].map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setSelectedTone(t.value)}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer ${
                        selectedTone === t.value
                          ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                      }`}
                      title={t.desc}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Style level adjustments */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Choose Formatting Style</span>
                  <span className="text-[11px] text-slate-400">Controls sentence complexity & structure</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" id="style-options-group">
                  {[
                    { value: "business", label: "Business Standard" },
                    { value: "simple", label: "Simple & Clear" },
                    { value: "academic", label: "Academic Copy" },
                    { value: "concise", label: "Ultra Concise" },
                    { value: "detailed", label: "Elaborated Proofing" }
                  ].map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setSelectedStyle(s.value)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border text-center transition-all cursor-pointer ${
                        selectedStyle === s.value
                          ? "bg-slate-800 border-slate-800 text-white"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Editor Input Area */}
            <div className="flex-grow relative flex flex-col">
              <textarea
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Start typing or copy-paste your raw content draft here. You can also pick a weak sentence draft from the presets below to trial standard corrections instantly..."
                className="w-full flex-grow p-6 text-base text-slate-800 bg-white placeholder-slate-450 focus:outline-none resize-none leading-relaxed min-h-[220px]"
                id="main-editor-textarea"
                maxLength={4000}
              />
            </div>

            {/* Editor Footer Status Banner */}
            <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 shrink-0 flex flex-wrap justify-between items-center gap-3" id="editor-footer">
              <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200 shadow-3xs">
                  {wordCount} {wordCount === 1 ? "word" : "words"}
                </span>
                <span className="bg-white px-2 py-0.5 rounded border border-slate-200 shadow-3xs">
                  {charCount}/4000 chars
                </span>
              </div>

              <div id="cta-button-container">
                <button
                  type="button"
                  onClick={() => handleAnalyzeText()}
                  disabled={loading || !inputText.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-xl font-bold text-sm shadow-xs hover:shadow-md disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none transition-all duration-155 flex items-center gap-2 cursor-pointer"
                  id="submit-analysis-btn"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Polishing Draft...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-indigo-100" />
                      <span>Polish & Correct Text</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Validation errors */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800 text-sm flex items-start gap-2.5" id="analysis-error-banner">
              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5 animate-ping"></span>
              <p className="font-semibold leading-relaxed">{error}</p>
            </div>
          )}

          {/* Quick Trial Templates Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4" id="templates-bank">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <BookOpen className="w-4 h-4 text-slate-500" />
              <h3 className="font-bold text-slate-800 text-sm tracking-tight">Need a Sandbox Trial? Pick a weak draft:</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SAMPLE_TEMPLATES.map((tpl, i) => (
                <div 
                  key={i} 
                  onClick={() => loadTemplate(tpl.text, tpl.tone, tpl.style)}
                  className="group relative bg-slate-50 hover:bg-indigo-50/20 border border-slate-200 hover:border-indigo-300 rounded-xl p-4 cursor-pointer transition-all hover:shadow-3xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-700 group-hover:text-indigo-900 transition-colors">
                      {tpl.name}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                      {tpl.tone}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mb-2 truncate italic">{tpl.description}</p>
                  <p className="text-xs text-slate-600 line-clamp-2 font-mono whitespace-pre-wrap pl-2 border-l-2 border-slate-300 group-hover:border-indigo-400">
                    "{tpl.text}"
                  </p>
                </div>
              ))}
            </div>
          </div>

        </section>

        {/* Right Side: Sidebar Recommendations & Live Interactive Feedback */}
        <aside className="w-full xl:w-[480px] bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden shrink-0 shadow-xs" id="right-results-aside">
          
          {/* Aside Header Panel: Displays Writing metrics overview or helpful tips if empty */}
          <div className="p-6 bg-slate-50 border-b border-slate-200 shrink-0" id="aside-header">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Linguistic Analysis</span>
              {currentResult && (
                <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded ${
                  currentResult.hasChanges ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                }`}>
                  {currentResult.hasChanges ? "Minor tweaks required" : "Perfect Draft Already"}
                </span>
              )}
            </div>

            {currentResult ? (
              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-2xl font-black text-slate-930 tracking-tight font-sans">
                    Score: <span className="text-indigo-600 font-mono">{currentResult.readabilityScore}</span>
                    <span className="text-slate-300 text-lg font-light">/100</span>
                  </h3>
                  <p className="text-xs text-slate-500 text-right">
                    {currentResult.corrections.length} correction{currentResult.corrections.length === 1 ? "" : "s"} highlighted
                  </p>
                </div>

                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-2.5 rounded-full transition-all duration-1000 ease-out" 
                    style={{ width: `${currentResult.readabilityScore}%` }}
                  ></div>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900">Analysis Engine Idle</h3>
                <p className="text-xs text-slate-500">Provide a sentence on the left to see the linguistic evaluation, grammar repairs, and structural scores.</p>
              </div>
            )}
          </div>

          {currentResult ? (
            /* Results Tab & Navigation container */
            <div className="flex-grow flex flex-col min-h-[450px] overflow-hidden" id="results-engine-box">
              {/* Tabs list */}
              <div className="flex border-b border-slate-200 bg-slate-50/50" id="results-nav-tabs">
                {[
                  { value: "diff", label: "Comparative View", desc: "Red/Green Diff" },
                  { value: "coaching", label: "Correction Log", desc: "Coaching notes" },
                  { value: "metrics", label: "Quality Audit", desc: "Star review" }
                ].map((tab) => (
                  <button
                    key={tab.value}
                    onClick={() => setResultTab(tab.value as any)}
                    className={`flex-1 py-3 text-center border-b-2 font-semibold text-xs transition-all cursor-pointer ${
                      resultTab === tab.value
                        ? "border-indigo-600 text-indigo-700 bg-white"
                        : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50"
                    }`}
                  >
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Dynamic scrollable body for analytics tab */}
              <div className="flex-grow overflow-y-auto p-5 space-y-6 bg-white shrink">
                
                {resultTab === "diff" && (
                  <div className="space-y-4 animate-fade-in" id="tab-diff-panel">
                    <TextDiffView 
                      originalText={currentResult.originalText}
                      correctedText={currentResult.correctedText}
                      corrections={currentResult.corrections}
                      onCopyToClipboard={(text) => {
                        navigator.clipboard.writeText(text);
                      }}
                    />

                    {/* Overall AI feedback review block */}
                    <div className="p-4 bg-indigo-50/30 border border-indigo-100 rounded-xl space-y-2">
                      <span className="text-[10px] font-bold text-indigo-800 tracking-wider uppercase flex items-center gap-1.5">
                        <Sparkle className="w-3.5 h-3.5" />
                        Executive Critique
                      </span>
                      <p className="text-xs text-slate-600 leading-relaxed italic">
                        "{currentResult.overallAnalysis}"
                      </p>
                    </div>

                    {/* Additional style recommendations */}
                    {currentResult.styleSuggestions && currentResult.styleSuggestions.length > 0 && (
                      <div className="space-y-2" id="style-recommendations">
                        <h4 className="text-xs font-bold text-slate-500 tracking-wider uppercase">Style Recommendations:</h4>
                        <ul className="space-y-1.5 pl-1">
                          {currentResult.styleSuggestions.map((s, idx) => (
                            <li key={idx} className="text-xs text-gray-700 flex items-start gap-2">
                              <span className="text-indigo-500 font-bold shrink-0">✔</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {resultTab === "coaching" && (
                  <div className="animate-fade-in shrink" id="tab-coaching-panel">
                    <p className="text-xs text-slate-500 mb-4 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      Learn from errors easily. Hover over red markers in the Comparative View or browse detailed grammatical annotations below:
                    </p>
                    <CorrectionLog corrections={currentResult.corrections} />
                  </div>
                )}

                {resultTab === "metrics" && (
                  <div className="animate-fade-in shrink" id="tab-metrics-panel">
                    <ReviewMeters 
                      readabilityScore={currentResult.readabilityScore}
                      vibeRating={currentResult.vibeRating}
                      toneDetected={currentResult.toneDetected}
                    />
                  </div>
                )}
              </div>

              {/* Action buttons footer for Export & Copy */}
              <div className="p-6 border-t border-slate-200 bg-slate-50 shrink-0 space-y-2" id="results-footer">
                <div className="flex gap-2">
                  <button
                    onClick={copyRefinedText}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 py-3 rounded-xl font-bold text-sm border border-slate-300 hover:border-slate-400 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                    id="copy-polished-aside-btn"
                  >
                    {copiedText ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-700">Copied to Clipboard</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-slate-500" />
                        <span>Copy Refined Draft</span>
                      </>
                    )}
                  </button>

                  <button 
                    onClick={handleExportFile}
                    className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-bold text-sm shadow-xs hover:bg-slate-800 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                    id="export-doc-btn"
                  >
                    <Download className="w-4 h-4 text-indigo-200" />
                    <span>Export Markdown</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Blank Slate Helper Panel */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4" id="empty-results-fallback">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center" id="fallback-graphics">
                <Sparkles className="w-8 h-8 text-indigo-500" />
              </div>
              <div className="space-y-1.5 max-w-sm">
                <h4 className="font-bold text-slate-800 text-sm">Review Panel is Empty</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enter some raw draft, select a desired target Tone & Style Format, then click "Polish & Correct Text" to execute standard analysis.
                </p>
              </div>

              {/* Quick display of correction history if present */}
              {history.length > 0 && (
                <div className="w-full pt-6 border-t border-slate-100 space-y-3" id="history-panel-quick">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" />
                      Recent analysis sessions ({history.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => saveHistory([])}
                      className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear History
                    </button>
                  </div>
                  <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1 text-left" id="history-micro-list">
                    {history.map((h) => (
                      <div
                        key={h.id}
                        onClick={() => loadHistoryItem(h)}
                        className="bg-slate-50 hover:bg-indigo-50/20 border border-slate-200 hover:border-indigo-300 p-2.5 rounded-lg text-xs cursor-pointer transition-all flex items-center justify-between gap-3 group"
                      >
                        <div className="truncate flex-grow space-y-1">
                          <p className="text-[11px] font-bold text-slate-700 tracking-tight leading-none capitalize">
                            Tone: {h.tone} · style: {h.style}
                          </p>
                          <p className="text-slate-500 truncate font-mono text-[10px] leading-tight">
                            "{h.originalText}"
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[10px] text-slate-400 font-mono">{h.timestamp}</span>
                          <button
                            onClick={(e) => deleteHistoryItem(e, h.id)}
                            className="text-slate-300 hover:text-rose-600 p-1 rounded hover:bg-white select-none opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Delete item"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

        </aside>

      </main>

      {/* 3. Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 px-6 shrink-0 text-center" id="app-footer">
        <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
          <span>Crafted in AI Studio with Clean Minimalism. Powered by standard server-side Gemini 3.5.</span>
          <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
        </p>
      </footer>
    </div>
  );
}
