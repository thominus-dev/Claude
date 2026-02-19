"use client";

import { useState, useRef, useEffect } from "react";
import type { IdeaGeneratorInput, GeneratedIdea, FineTuneMessage } from "@/types";

interface Step2Props {
  idea: GeneratedIdea;
  context: IdeaGeneratorInput;
  onComplete: (finalMessage: string) => void;
  onBack: () => void;
}

interface ChatEntry {
  role: "user" | "assistant";
  instruction?: string;
  updatedMessage?: string;
  explanation?: string;
  content: string;
}

export default function Step2FineTuner({
  idea,
  context,
  onComplete,
  onBack,
}: Step2Props) {
  const [currentMessage, setCurrentMessage] = useState(idea.suggestedMessage);
  const [instruction, setInstruction] = useState("");
  const [history, setHistory] = useState<FineTuneMessage[]>([]);
  const [chat, setChat] = useState<ChatEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingMessage, setEditingMessage] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const QUICK_INSTRUCTIONS = [
    "Skróć o połowę",
    "Dodaj więcej danych i liczb",
    "Spraw by brzmiała bardziej osobiście",
    "Użyj języka korzyści biznesowych",
    "Dodaj pilność (deadline)",
    "Upewnij się że CTA jest wyraźniejszy",
    "Zmień ton na bardziej formalny",
    "Podkreśl ROI dla decydenta",
  ];

  const handleFineTune = async () => {
    if (!instruction.trim()) return;
    setLoading(true);
    setError(null);

    const userEntry: ChatEntry = {
      role: "user",
      content: instruction,
    };
    setChat((prev) => [...prev, userEntry]);

    try {
      const res = await fetch("/api/finetune", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentMessage,
          instruction,
          history,
          context,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Błąd fine-tuningu");

      const assistantEntry: ChatEntry = {
        role: "assistant",
        content: data.updatedMessage,
        updatedMessage: data.updatedMessage,
        explanation: data.explanation,
      };
      setChat((prev) => [...prev, assistantEntry]);

      const newHistory: FineTuneMessage[] = [
        ...history,
        { role: "user", content: instruction },
        {
          role: "assistant",
          content: JSON.stringify({
            updatedMessage: data.updatedMessage,
            explanation: data.explanation,
          }),
        },
      ];
      setHistory(newHistory);
      setCurrentMessage(data.updatedMessage);
      setInstruction("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Nieznany błąd");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Krok 2: Fine-tuning
          </h2>
          <p className="text-gray-500 mt-1">
            Iteracyjnie doskonał wiadomość przez dialog z AI. Podaj instrukcje
            co zmienić a AI dostosuje komunikat.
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Current message */}
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="section-title">Aktualna wiadomość</h3>
            <button
              onClick={() => setEditingMessage(!editingMessage)}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
            >
              {editingMessage ? "Zatwierdź" : "Edytuj ręcznie"}
            </button>
          </div>
          {editingMessage ? (
            <textarea
              className="input-field resize-none"
              rows={14}
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
            />
          ) : (
            <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap font-mono leading-relaxed min-h-[200px]">
              {currentMessage}
            </div>
          )}
          <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {currentMessage.split(/\s+/).length} słów
          </div>
          <button
            className="btn-primary w-full mt-4"
            onClick={() => onComplete(currentMessage)}
          >
            Przejdź do Sita Sokratesa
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

        {/* Right: Chat */}
        <div className="card flex flex-col" style={{ minHeight: "500px" }}>
          <h3 className="section-title mb-3">Dialog edycji</h3>

          {/* Chat history */}
          <div className="flex-1 overflow-y-auto space-y-3 mb-4 max-h-[320px] pr-1">
            {chat.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <svg
                  className="w-10 h-10 mx-auto mb-2 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
                <p className="text-sm">
                  Podaj instrukcję jak zmienić wiadomość...
                </p>
              </div>
            )}
            {chat.map((entry, i) => (
              <div
                key={i}
                className={`${
                  entry.role === "user"
                    ? "flex justify-end"
                    : "flex justify-start"
                }`}
              >
                {entry.role === "user" ? (
                  <div className="bg-indigo-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[85%] text-sm">
                    {entry.content}
                  </div>
                ) : (
                  <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-2.5 max-w-[90%] text-sm space-y-2">
                    {entry.explanation && (
                      <p className="text-gray-500 italic text-xs border-b border-gray-200 pb-2">
                        {entry.explanation}
                      </p>
                    )}
                    <p className="text-gray-700 font-medium">Wiadomość zaktualizowana</p>
                  </div>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Quick instructions */}
          <div className="mb-3">
            <p className="text-xs font-medium text-gray-500 mb-1.5">
              Szybkie instrukcje:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_INSTRUCTIONS.map((qi) => (
                <button
                  key={qi}
                  onClick={() => setInstruction(qi)}
                  className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-100 transition-colors"
                >
                  {qi}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          {error && (
            <div className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-2">
              {error}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              className="input-field flex-1"
              placeholder="Wpisz instrukcję edycji..."
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !loading) {
                  e.preventDefault();
                  handleFineTune();
                }
              }}
              disabled={loading}
            />
            <button
              className="btn-primary px-4"
              onClick={handleFineTune}
              disabled={!instruction.trim() || loading}
            >
              {loading ? (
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
              ) : (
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
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
