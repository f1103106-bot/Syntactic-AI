import React from "react";
import { VibeRating } from "../types";
import { Star, ShieldAlert, BadgeInfo, CheckCircle, Sparkles } from "lucide-react";

interface ReviewMetersProps {
  readabilityScore: number;
  vibeRating: VibeRating;
  toneDetected: string;
}

export default function ReviewMeters({ readabilityScore, vibeRating, toneDetected }: ReviewMetersProps) {
  // Determine readability description
  const getReadabilityText = (score: number) => {
    if (score >= 80) return { label: "Very Easy", color: "text-emerald-600 bg-emerald-50 border-emerald-200", desc: "Easy to read for almost anyone. Conversational and straightforward." };
    if (score >= 60) return { label: "Standard", color: "text-blue-600 bg-blue-50 border-blue-200", desc: "Clear, understandable, and accessible to general audiences." };
    if (score >= 40) return { label: "Fairly Difficult", color: "text-amber-600 bg-amber-50 border-amber-200", desc: "Requires careful reading. Often Academic or highly technical." };
    return { label: "Very Complex", color: "text-rose-600 bg-rose-50 border-rose-200", desc: "Highly dense, heavy jargon, or excessively long sentences." };
  };

  const readInfo = getReadabilityText(readabilityScore);

  const stats = [
    { label: "Clarity", value: vibeRating.clarity, desc: "How easy is the text to understand?" },
    { label: "Professionalism", value: vibeRating.professionalism, desc: "Is the wording appropriate for work context?" },
    { label: "Engagement", value: vibeRating.engagement, desc: "Does the structure capture reader attention?" }
  ];

  return (
    <div className="space-y-6" id="review-meters-section">
      {/* Title */}
      <div className="flex items-center gap-2 border-b border-gray-100 pb-3" id="vibe-metrics-title">
        <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
        <h3 className="font-semibold text-gray-800 text-base">Metrics & Linguistic Review</h3>
      </div>

      {/* Main Score & Readability Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Readability Ring Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:shadow-sm transition-shadow">
          <div className="relative flex items-center justify-center w-20 h-20 shrink-0">
            {/* SVG Progress Ring */}
            <svg className="w-20 h-20 transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="32"
                className="stroke-gray-100 fill-transparent"
                strokeWidth="6"
              />
              <circle
                cx="40"
                cy="40"
                r="32"
                className="stroke-indigo-600 fill-transparent transition-all duration-1000 ease-out"
                strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 32}`}
                strokeDashoffset={`${2 * Math.PI * 32 * (1 - Math.max(0, Math.min(100, readabilityScore)) / 100)}`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-lg font-bold text-gray-800 font-mono">
              {readabilityScore}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Readability Index</span>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${readInfo.color}`}>
                {readInfo.label}
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">{readInfo.desc}</p>
          </div>
        </div>

        {/* Tone Detected Card */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col justify-between hover:shadow-sm transition-shadow">
          <div>
            <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Detected Voice Tone</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
              <h4 className="font-medium text-gray-800 text-sm capitalize">{toneDetected || "Neutral"}</h4>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2 leading-relaxed">
            AI evaluated the vocabulary choices, grammar style, and phrase structures to categorize this mood.
          </p>
        </div>
      </div>

      {/* Vibe Star Ratings */}
      <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-4">
        <h4 className="text-xs font-semibold text-gray-500 tracking-wider uppercase">Precision Evaluation</h4>
        <div className="space-y-3">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 last:border-0 pb-3 last:pb-0">
              <div className="space-y-0.5">
                <span className="text-sm font-medium text-gray-700">{stat.label}</span>
                <p className="text-xs text-gray-400 leading-none">{stat.desc}</p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= (stat.value || 0)
                          ? "fill-amber-400 text-amber-500"
                          : "text-gray-300 fill-transparent"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-mono font-bold text-gray-600 bg-white border border-gray-200 px-1.5 py-0.5 rounded">
                  {stat.value}/5
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
