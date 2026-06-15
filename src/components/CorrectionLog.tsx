import React, { useState } from "react";
import { HighlightCorrection } from "../types";
import { 
  BadgeAlert, 
  Info, 
  ListFilter, 
  Sparkle,
  Type as FontIcon, 
  MessageSquareDiff, 
  HelpCircle,
  FileSpreadsheet
} from "lucide-react";

interface CorrectionLogProps {
  corrections: HighlightCorrection[];
}

export default function CorrectionLog({ corrections }: CorrectionLogProps) {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const categories = [
    { value: "all", label: "All Fixes", count: corrections.length },
    { value: "spelling", label: "Spelling", count: corrections.filter(c => c.type === "spelling").length },
    { value: "grammar", label: "Grammar", count: corrections.filter(c => c.type === "grammar").length },
    { value: "punctuation", label: "Punctuation", count: corrections.filter(c => c.type === "punctuation").length },
    { value: "style", label: "Vocabulary & Style", count: corrections.filter(c => c.type === "style").length },
    { value: "tone", label: "Tone Shifts", count: corrections.filter(c => c.type === "tone").length }
  ];

  const filteredCorrections = activeFilter === "all" 
    ? corrections 
    : corrections.filter(c => c.type === activeFilter);

  const getTypeBadgeStyles = (type: string) => {
    switch (type) {
      case "spelling": 
        return { bg: "bg-red-50 text-red-700 border-red-200", label: "Spelling Correction" };
      case "grammar": 
        return { bg: "bg-amber-50 text-amber-700 border-amber-200", label: "Grammar Fix" };
      case "punctuation": 
        return { bg: "bg-sky-50 text-sky-700 border-sky-200", label: "Punctuation" };
      case "style": 
        return { bg: "bg-indigo-50 text-indigo-700 border-indigo-200", label: "Style Shift" };
      case "tone": 
        return { bg: "bg-teal-50 text-teal-700 border-teal-200", label: "Tone Match" };
      default: 
        return { bg: "bg-gray-50 text-gray-700 border-gray-200", label: "Adjustment" };
    }
  };

  return (
    <div className="space-y-4" id="correction-log-panel">
      {/* Filters Toolbar */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2 text-gray-700">
          <ListFilter className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-semibold uppercase tracking-wider">Filter Diagnostics [{corrections.length}]</span>
        </div>

        <div className="flex flex-wrap gap-1.5" id="correction-filters-shelf">
          {categories.map((cat) => {
            if (cat.value !== "all" && cat.count === 0) return null; // Hide empty categories
            const isActive = activeFilter === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => setActiveFilter(cat.value)}
                className={`px-3 py-1 text-xs font-medium rounded-full border transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive 
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-xs" 
                    : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isActive ? "bg-indigo-500 text-indigo-50" : "bg-gray-100 text-gray-500"
                }`}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Corrections List */}
      <div className="space-y-3" id="corrections-scroller-box">
        {filteredCorrections.length === 0 ? (
          <div className="bg-gray-50/50 border border-gray-200 rounded-xl p-8 text-center" id="empty-corrections-log">
            <p className="text-sm font-medium text-gray-400">No fixes match this filter category.</p>
          </div>
        ) : (
          filteredCorrections.map((corr, idx) => {
            const badge = getTypeBadgeStyles(corr.type);
            return (
              <div 
                key={idx} 
                className="bg-white border border-gray-200 hover:border-gray-300 rounded-xl p-4 transition-all hover:shadow-xs flex flex-col md:flex-row md:items-start justify-between gap-4"
                id={`correction-item-${idx}`}
              >
                {/* Visual Representation of Change */}
                <div className="space-y-2 flex-grow" id={`change-display-${idx}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] font-semibold px-2.5 py-0.5 border rounded-full uppercase tracking-wider ${badge.bg}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Red/Green side-by-side transition */}
                  <div className="flex flex-wrap items-center gap-2 text-sm bg-gray-55/30 px-3 py-2 rounded-lg border border-gray-100 font-mono">
                    <span className="text-red-700 bg-red-50 px-1.5 py-0.5 rounded text-[13px] line-through font-medium">
                      {corr.original || "[blank]"}
                    </span>
                    <span className="text-gray-400 font-semibold text-xs">➔</span>
                    <span className="text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded text-[13px] font-semibold">
                      {corr.replacement || "[deleted]"}
                    </span>
                  </div>
                </div>

                {/* Educational Reasoning */}
                <div className="md:w-1/2 flex items-start gap-2.5 bg-indigo-50/20 border border-indigo-50/50 rounded-xl p-3" id={`education-box-${idx}`}>
                  <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-indigo-950">Grammar Coaching Note</p>
                    <p className="text-xs text-gray-600 leading-relaxed">{corr.reason}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
