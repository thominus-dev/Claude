"use client";

import { useState } from "react";
import Stepper from "@/components/Stepper";
import Step1IdeaGenerator from "@/components/Step1IdeaGenerator";
import Step2FineTuner from "@/components/Step2FineTuner";
import Step3SocraticSieve from "@/components/Step3SocraticSieve";
import type { GeneratedIdea, IdeaGeneratorInput } from "@/types";

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const [idea, setIdea] = useState<GeneratedIdea | null>(null);
  const [context, setContext] = useState<IdeaGeneratorInput | null>(null);
  const [finalMessage, setFinalMessage] = useState<string>("");

  const completeStep1 = (generatedIdea: GeneratedIdea, input: IdeaGeneratorInput) => {
    setIdea(generatedIdea);
    setContext(input);
    setFinalMessage(generatedIdea.suggestedMessage);
    setCompletedSteps((prev) => Array.from(new Set([...prev, 1])));
    setCurrentStep(2);
  };

  const completeStep2 = (message: string) => {
    setFinalMessage(message);
    setCompletedSteps((prev) => Array.from(new Set([...prev, 2])));
    setCurrentStep(3);
  };

  const resetAll = () => {
    setCurrentStep(1);
    setCompletedSteps([]);
    setIdea(null);
    setContext(null);
    setFinalMessage("");
  };

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-gray-900 leading-none">CommPilot</h1>
              <p className="text-xs text-gray-500">AI dla sprzedaży B2B</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 hidden sm:block">
              Twój asystent komunikacji sprzedażowej
            </span>
            {completedSteps.length > 0 && (
              <button
                onClick={resetAll}
                className="text-xs text-gray-500 hover:text-red-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:border-red-200 transition-colors"
              >
                Zacznij od nowa
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero (only on step 1 without results) */}
        {currentStep === 1 && completedSteps.length === 0 && (
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 rounded-full px-4 py-1.5 text-sm font-medium mb-4 border border-indigo-100">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              Powered by Claude AI
            </div>
            <h2 className="text-4xl font-black text-gray-900 mb-3">
              Komunikacja która
              <span className="text-indigo-600"> otwiera drzwi</span>
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              Trzyetapowy proces tworzenia idealnej wiadomości B2B: od pomysłu,
              przez precyzyjny fine-tuning, do weryfikacji metodą Sokratesa.
            </p>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 text-left">
              {[
                {
                  icon: "💡",
                  title: "Analiza trendów",
                  desc: "Pomysły oparte na aktualnych wyzwaniach branżowych i roli odbiorcy",
                },
                {
                  icon: "✏️",
                  title: "Iteracyjny fine-tuning",
                  desc: "Dialog z AI – każda instrukcja udoskonala wiadomość bez utraty kontekstu",
                },
                {
                  icon: "🔍",
                  title: "Sito Sokratesa",
                  desc: "6-wymiarowa diagnoza skuteczności i gotowa ulepszona wersja",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="card text-center hover:shadow-md transition-shadow"
                >
                  <div className="text-3xl mb-2">{f.icon}</div>
                  <p className="font-bold text-gray-800 mb-1">{f.title}</p>
                  <p className="text-xs text-gray-500">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stepper */}
        <div className="card mb-8">
          <Stepper
            currentStep={currentStep}
            completedSteps={completedSteps}
            onStepClick={(step) => {
              if (completedSteps.includes(step) || step <= Math.max(...completedSteps, 1)) {
                setCurrentStep(step);
              }
            }}
          />
        </div>

        {/* Step content */}
        {currentStep === 1 && <Step1IdeaGenerator onComplete={completeStep1} />}

        {currentStep === 2 && idea && context && (
          <Step2FineTuner
            idea={idea}
            context={context}
            onComplete={completeStep2}
            onBack={() => setCurrentStep(1)}
          />
        )}

        {currentStep === 3 && context && (
          <Step3SocraticSieve
            message={finalMessage}
            context={context}
            onBack={() => setCurrentStep(2)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        <p>
          CommPilot &mdash; Asystent komunikacji B2B dla Business Development Managerów
        </p>
      </footer>
    </div>
  );
}
