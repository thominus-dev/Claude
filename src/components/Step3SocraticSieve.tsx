"use client";

import { useState, useEffect } from "react";
import type { IdeaGeneratorInput, SocraticSieveOutput } from "@/types";

interface Step3Props {
  message: string;
  context: IdeaGeneratorInput;
  onBack: () => void;
}

const DIMENSION_ICONS: Record<string, string> = {
  Jasność: "👁",
  Dowód: "📊",
  Wartość: "💎",
  Relevancja: "🎯",
  Wiarygodność: "🤝",
  "Wezwanie do działania": "⚡",
};

const DIMENSION_COLORS: Record<string, string> = {
  Jasność: "blue",
  Dowód: "purple",
  Wartość: "green",
  Relevancja: "orange",
  Wiarygodność: "teal",
  "Wezwanie do działania": "red",
};

function ScoreRing({ score }: { score: number }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color =
    score >= 80
      ? "#22c55e"
      : score >= 60
      ? "#f59e0b"
      : "#ef4444";

  return (
    <div className="relative w-28 h-28 flex items-center justify-center">
      <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="10"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black text-gray-900">{score}</span>
        <span className="text-xs text-gray-500 font-medium">/ 100</span>
      </div>
    </div>
  );
}

export default function Step3SocraticSieve({
  message,
  context,
  onBack,
}: Step3Props) {
  const [result, setResult] = useState<SocraticSieveOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showImproved, setShowImproved] = useState(false);
  const [copied, setCopied] = useState<"original" | "improved" | null>(null);
  const [activeTab, setActiveTab] = useState<"analysis" | "improved">("analysis");

  useEffect(() => {
    runAnalysis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/socratic-sieve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, context }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Błąd analizy");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Nieznany błąd");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, type: "original" | "improved") => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Krok 3: Sito Sokratesa
          </h2>
          <p className="text-gray-500 mt-1">
            Analiza wiadomości w 6 wymiarach skuteczności. Pytania sokratejskie
            ujawniają słabe punkty i wskazują konkretne ulepszenia.
          </p>
        </div>
        <button
          onClick={onBack}
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 flex-shrink-0"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Wróć
        </button>
      </div>

      {/* Original message preview */}
      <div className="card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-700">
            Analizowana wiadomość
          </h3>
          <button
            onClick={() => copyToClipboard(message, "original")}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
          >
            {copied === "original" ? (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Skopiowano
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Kopiuj
              </>
            )}
          </button>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600 whitespace-pre-wrap font-mono leading-relaxed max-h-32 overflow-y-auto">
          {message}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="card text-center py-12">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
            </div>
            <div>
              <p className="font-semibold text-gray-800">Analizuję przez Sito Sokratesa...</p>
              <p className="text-sm text-gray-500 mt-1">
                Oceniam 6 wymiarów skuteczności komunikatu
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={runAnalysis} className="btn-primary text-xs py-1.5 px-3 ml-4">
            Spróbuj ponownie
          </button>
        </div>
      )}

      {/* Results */}
      {result && (
        <>
          {/* Score + Summary */}
          <div className="card">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <ScoreRing score={result.overallScore} />
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-bold text-gray-900 text-lg mb-1">
                  {result.overallScore >= 80
                    ? "Świetna wiadomość!"
                    : result.overallScore >= 60
                    ? "Dobra wiadomość z potencjałem"
                    : "Wiadomość wymaga pracy"}
                </h3>
                <p className="text-gray-600 text-sm">{result.summary}</p>

                <div className="flex flex-wrap gap-3 mt-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1.5">
                      Mocne strony
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.strengths.map((s, i) => (
                        <span
                          key={i}
                          className="badge bg-green-50 text-green-700 border border-green-100"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("analysis")}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "analysis"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Analiza Sokratejska
            </button>
            <button
              onClick={() => setActiveTab("improved")}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "improved"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Ulepszona wiadomość
            </button>
          </div>

          {/* Analysis tab */}
          {activeTab === "analysis" && (
            <div className="space-y-4">
              {/* Areas to improve */}
              {result.improvements.length > 0 && (
                <div className="card border-amber-100 bg-amber-50">
                  <h3 className="text-sm font-bold text-amber-800 mb-2">
                    Obszary do poprawy
                  </h3>
                  <ul className="space-y-1">
                    {result.improvements.map((imp, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-amber-700"
                      >
                        <span className="mt-0.5">→</span>
                        {imp}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Socratic questions */}
              <div className="space-y-3">
                {result.questions.map((q, i) => {
                  const color = DIMENSION_COLORS[q.dimension] || "gray";
                  const icon = DIMENSION_ICONS[q.dimension] || "?";
                  return (
                    <div key={i} className="card hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{icon}</span>
                        <span
                          className={`badge bg-${color}-50 text-${color}-700 border border-${color}-100`}
                        >
                          {q.dimension}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-gray-800 italic mb-1.5">
                        &quot;{q.question}&quot;
                      </p>
                      <p className="text-sm text-gray-600 mb-2">{q.issue}</p>
                      <div className="flex items-start gap-2 bg-indigo-50 rounded-lg p-3">
                        <svg
                          className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.347.347a3.001 3.001 0 00-.835 1.644L12 20.5l-.81-1.373a3.001 3.001 0 00-.835-1.644l-.347-.347z"
                          />
                        </svg>
                        <p className="text-xs text-indigo-700 font-medium">
                          {q.recommendation}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Improved message tab */}
          {activeTab === "improved" && (
            <div className="card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="section-title">Ulepszona wiadomość</h3>
                <button
                  onClick={() => copyToClipboard(result.improvedMessage, "improved")}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
                >
                  {copied === "improved" ? (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Skopiowano!
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Kopiuj
                    </>
                  )}
                </button>
              </div>
              <div className="bg-green-50 border border-green-100 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap font-mono leading-relaxed">
                {result.improvedMessage}
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-green-700">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Uwzględnia wszystkie wskazówki sokratejskie
              </div>
            </div>
          )}

          {/* Start over */}
          <div className="card bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-800">Chcesz zacząć od nowa?</p>
                <p className="text-sm text-gray-500">
                  Wróć do kroku 2 by dalej udoskonalać wiadomość lub wygeneruj nowy pomysł
                </p>
              </div>
              <div className="flex gap-3">
                <button onClick={onBack} className="btn-secondary text-sm">
                  Wróć do edycji
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
