import React, { useState } from "react";
import { HighlightCorrection } from "../types";
import { Copy, Check, Eye, EyeOff, RefreshCw, FileText } from "lucide-react";

interface TextDiffViewProps {
  originalText: string;
  correctedText: string;
  corrections: HighlightCorrection[];
  onCopyToClipboard: (text: string) => void;
}

export default function TextDiffView({
  originalText,
  correctedText,
  corrections,
  onCopyToClipboard
}: TextDiffViewProps) {
  const [copiedOriginal, setCopiedOriginal] = useState(false);
  const [copiedCorrected, setCopiedCorrected] = useState(false);
  const [showColoredDiffs, setShowColoredDiffs] = useState(true);

  const handleCopyOriginal = () => {
    onCopyToClipboard(originalText);
    setCopiedOriginal(true);
    setTimeout(() => setCopiedOriginal(false), 2000);
  };

  const handleCopyCorrected = () => {
    onCopyToClipboard(correctedText);
    setCopiedCorrected(true);
    setTimeout(() => setCopiedCorrected(false), 2000);
  };

  // Helper to highlight changes in the original text (red strikes) and corrected text (green highlights)
  const renderHighlightedOriginal = () => {
    if (!showColoredDiffs || corrections.length === 0) {
      return <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{originalText}</p>;
    }

    let elements: React.ReactNode[] = [];
    let lastIndex = 0;
    
    // Sort corrections by where they are in the text to replace them sequentially if possible
    // Since we don't have exact offsets for all, we can do substring replacement carefully.
    // To prevent overlapping replacements breaking things, let's do a reliable keyword highlight.
    const sortedCorrections = [...corrections].filter(c => c.original.trim().length > 0);

    if (sortedCorrections.length === 0) {
      return <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{originalText}</p>;
    }

    // Simple approach: find each original word and replace it with a styled span.
    // To keep it 100% robust and prevent crashing on regex, we can escape the string.
    try {
      let text = originalText;
      let parts: React.ReactNode[] = [];
      
      // Let's build a regex that matches any of the original phrases
      // Escape special regex chars
      const escapedPhrases = sortedCorrections
        .map(c => c.original.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .filter(p => p.length > 0);
      
      if (escapedPhrases.length === 0) {
        return <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{originalText}</p>;
      }

      // Match complete words/phrases to prevent partial matches
      const regex = new RegExp(`(${escapedPhrases.join("|")})`, "g");
      const splitted = text.split(regex);

      return (
        <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">
          {splitted.map((part, index) => {
            const match = sortedCorrections.find(c => c.original.toLowerCase() === part.toLowerCase());
            if (match) {
              const categoryColor = getCategoryColor(match.type);
              return (
                <span
                  key={index}
                  className={`inline bg-rose-50 text-rose-700 hover:bg-rose-100 px-1 py-0.5 rounded border border-rose-200 cursor-help select-none line-through decoration-rose-600 decoration-2 mx-0.5 transition-colors`}
                  title={`${match.type.toUpperCase()}: ${match.reason}`}
                >
                  {part}
                </span>
              );
            }
            return <span key={index}>{part}</span>;
          })}
        </p>
      );
    } catch (e) {
      // Fallback
      return <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{originalText}</p>;
    }
  };

  const renderHighlightedCorrected = () => {
    if (!showColoredDiffs || corrections.length === 0) {
      return <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed font-sans">{correctedText}</p>;
    }

    const sortedCorrections = [...corrections].filter(c => c.replacement.trim().length > 0);

    if (sortedCorrections.length === 0) {
      return <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{correctedText}</p>;
    }

    try {
      let text = correctedText;
      const escapedPhrases = sortedCorrections
        .map(c => c.replacement.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .filter(p => p.length > 0);
      
      // Remove duplicates
      const uniquePhrases = Array.from(new Set(escapedPhrases));
      
      if (uniquePhrases.length === 0) {
        return <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{correctedText}</p>;
      }

      const regex = new RegExp(`(${uniquePhrases.join("|")})`, "g");
      const splitted = text.split(regex);

      return (
        <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed font-sans">
          {splitted.map((part, index) => {
            const match = sortedCorrections.find(c => c.replacement.toLowerCase() === part.toLowerCase());
            if (match) {
              const bgAndTextColor = getReplacementColor(match.type);
              return (
                <span
                  key={index}
                  className={`inline ${bgAndTextColor} font-semibold transition-colors rounded px-1 py-0.5 border border-dashed hover:shadow-xs cursor-help mx-0.5`}
                  title={`Modified from "${match.original}" due to: ${match.reason}`}
                >
                  {part}
                </span>
              );
            }
            return <span key={index}>{part}</span>;
          })}
        </p>
      );
    } catch (e) {
      return <p className="text-gray-800 text-sm whitespace-pre-wrap leading-relaxed">{correctedText}</p>;
    }
  };

  // Assign colors matching correction categories
  const getCategoryColor = (type: string) => {
    switch (type) {
      case "spelling": return "border-red-300 text-red-700 bg-red-50";
      case "grammar": return "border-amber-300 text-amber-700 bg-amber-50";
      case "punctuation": return "border-blue-300 text-blue-700 bg-blue-50";
      case "style": return "border-indigo-300 text-indigo-700 bg-indigo-50";
      case "tone": return "border-teal-300 text-teal-700 bg-teal-50";
      default: return "border-gray-300 text-gray-700 bg-gray-50";
    }
  };

  const getReplacementColor = (type: string) => {
    switch (type) {
      case "spelling": return "bg-emerald-50 text-emerald-800 border-emerald-300";
      case "grammar": return "bg-green-50 text-green-800 border-green-300";
      case "punctuation": return "bg-sky-50 text-sky-800 border-sky-300";
      case "style": return "bg-indigo-50 text-indigo-800 border-indigo-300";
      case "tone": return "bg-teal-50 text-teal-800 border-teal-300";
      default: return "bg-emerald-50 text-emerald-800 border-emerald-300";
    }
  };

  return (
    <div className="space-y-4" id="text-diff-container">
      {/* View settings toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl" id="diff-toolbar">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Compare & Inspect</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowColoredDiffs(!showColoredDiffs)}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg text-gray-600 bg-white border border-gray-300 hover:bg-gray-100 transition-colors"
            id="toggle-diff-highlights"
          >
            {showColoredDiffs ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Hide Highlight Spans</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Show Highlight Spans</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Original Draft side */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs hover:border-gray-300 transition-colors flex flex-col" id="original-diff-panel">
          <div className="flex items-center justify-between bg-rose-50/50 border-b border-gray-100 px-4 py-2.5">
            <span className="text-xs font-bold text-rose-800 flex items-center gap-1.5 uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              Original draft
            </span>
            <button
              onClick={handleCopyOriginal}
              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 transition-all"
              title="Copy original draft"
              id="copy-original-btn"
            >
              {copiedOriginal ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <div className="p-4 flex-1 min-h-[160px] max-h-[350px] overflow-y-auto bg-gray-50/20">
            {renderHighlightedOriginal()}
          </div>
        </div>

        {/* Corrected & Polished Side */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs hover:border-indigo-200 transition-colors flex flex-col" id="polished-diff-panel">
          <div className="flex items-center justify-between bg-emerald-50/30 border-b border-gray-100 px-4 py-2.5">
            <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Refined draft
            </span>
            <button
              onClick={handleCopyCorrected}
              className="text-gray-400 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 transition-all"
              title="Copy refined text"
              id="copy-polished-btn"
            >
              {copiedCorrected ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
          <div className="p-4 flex-1 min-h-[160px] max-h-[350px] overflow-y-auto bg-white">
            {renderHighlightedCorrected()}
          </div>
        </div>
      </div>
    </div>
  );
}
