"use client";

import { useState } from "react";
import type { IdeaGeneratorInput, GeneratedIdea } from "@/types";

interface Step1Props {
  onComplete: (idea: GeneratedIdea, input: IdeaGeneratorInput) => void;
}

const ROLE_EXAMPLES = [
  "CEO / Prezes",
  "CTO / Dyrektor Techniczny",
  "CFO / Dyrektor Finansowy",
  "VP of Sales",
  "Head of Marketing",
  "Operations Manager",
  "HR Director",
  "Procurement Manager",
];

const INDUSTRY_EXAMPLES = [
  "Fintech / Bankowość",
  "E-commerce / Retail",
  "Healthcare / MedTech",
  "Manufacturing / Produkcja",
  "Logistics / Supply Chain",
  "SaaS / IT",
  "Real Estate",
  "Energy / Utilities",
];

export default function Step1IdeaGenerator({ onComplete }: Step1Props) {
  const [input, setInput] = useState<IdeaGeneratorInput>({
    role: "",
    industry: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [idea, setIdea] = useState<GeneratedIdea | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Błąd generowania");
      setIdea(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Nieznany błąd");
    } finally {
      setLoading(false);
    }
  };

  const isValid = input.role.trim() && input.industry.trim() && input.message.trim();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">
          Krok 1: Generator Pomysłu
        </h2>
        <p className="text-gray-500 mt-1">
          Podaj kontekst rozmowy a AI wygeneruje gotowy pomysł komunikacyjny
          oparty na trendach rynkowych.
        </p>
      </div>

      {/* Form */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Role */}
          <div>
            <label className="label">
              Stanowisko odbiorcy
              <span className="text-indigo-500 ml-1">*</span>
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="np. CFO, VP of Sales, CTO..."
              value={input.role}
              onChange={(e) => setInput({ ...input, role: e.target.value })}
              list="role-examples"
            />
            <datalist id="role-examples">
              {ROLE_EXAMPLES.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>

          {/* Industry */}
          <div>
            <label className="label">
              Branża
              <span className="text-indigo-500 ml-1">*</span>
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="np. Fintech, E-commerce, Healthcare..."
              value={input.industry}
              onChange={(e) => setInput({ ...input, industry: e.target.value })}
              list="industry-examples"
            />
            <datalist id="industry-examples">
              {INDUSTRY_EXAMPLES.map((i) => (
                <option key={i} value={i} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Message goal */}
        <div className="mt-5">
          <label className="label">
            Cel / Przekaz komunikacji
            <span className="text-indigo-500 ml-1">*</span>
          </label>
          <textarea
            className="input-field resize-none"
            rows={3}
            placeholder="Co chcesz osiągnąć? np. Umówienie demo, przedstawienie nowego produktu, nawiązanie relacji po targach..."
            value={input.message}
            onChange={(e) => setInput({ ...input, message: e.target.value })}
          />
        </div>

        <div className="mt-5 flex items-center justify-between">
          <p className="text-xs text-gray-400">
            Analiza trendów uwzględnia aktualne wyzwania branżowe i potrzeby stanowiska
          </p>
          <button
            className="btn-primary flex items-center gap-2"
            onClick={handleGenerate}
            disabled={!isValid || loading}
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Analizuję trendy...
              </>
            ) : (
              <>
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
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.347.347a3.001 3.001 0 00-.835 1.644L12 20.5l-.81-1.373a3.001 3.001 0 00-.835-1.644l-.347-.347z"
                  />
                </svg>
                Generuj pomysł
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Result */}
      {idea && (
        <div className="card border-indigo-100 space-y-5">
          {/* Title & Trend badge */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="badge bg-indigo-50 text-indigo-700 mb-2">
                Pomysł wygenerowany
              </span>
              <h3 className="text-xl font-bold text-gray-900">{idea.title}</h3>
            </div>
          </div>

          {/* Concept */}
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-gray-700 mb-1">Koncept</p>
            <p className="text-sm text-gray-700">{idea.concept}</p>
          </div>

          {/* Trend justification */}
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <svg
                className="w-4 h-4 text-amber-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
              <p className="text-sm font-semibold text-amber-800">
                Dlaczego teraz?
              </p>
            </div>
            <p className="text-sm text-amber-700">{idea.trendJustification}</p>
          </div>

          {/* Key points */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">
              Kluczowe punkty
            </p>
            <ul className="space-y-1.5">
              {idea.keyPoints.map((point, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Suggested message */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">
              Gotowa wiadomość
            </p>
            <div className="bg-white border border-gray-200 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap font-mono leading-relaxed">
              {idea.suggestedMessage}
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-3 pt-2">
            <button
              className="btn-secondary flex-1"
              onClick={handleGenerate}
            >
              Generuj nowy wariant
            </button>
            <button
              className="btn-primary flex-1"
              onClick={() => onComplete(idea, input)}
            >
              Fine-tuning wiadomości
              <svg
                className="w-4 h-4 ml-1.5 inline"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
