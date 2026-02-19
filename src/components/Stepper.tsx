"use client";

interface Step {
  number: number;
  title: string;
  description: string;
}

const STEPS: Step[] = [
  {
    number: 1,
    title: "Pomysł",
    description: "Generuj koncepcję komunikacji",
  },
  {
    number: 2,
    title: "Fine-tuning",
    description: "Dopracuj wiadomość",
  },
  {
    number: 3,
    title: "Sito Sokratesa",
    description: "Zdiagnozuj i ulepsz",
  },
];

interface StepperProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
  completedSteps: number[];
}

export default function Stepper({
  currentStep,
  onStepClick,
  completedSteps,
}: StepperProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        {/* Progress line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 z-0">
          <div
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{
              width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%`,
            }}
          />
        </div>

        {STEPS.map((step) => {
          const isCompleted = completedSteps.includes(step.number);
          const isCurrent = currentStep === step.number;
          const isClickable =
            isCompleted || step.number <= Math.max(...completedSteps, 1);

          return (
            <div
              key={step.number}
              className="flex flex-col items-center z-10 flex-1"
            >
              <button
                onClick={() =>
                  isClickable && onStepClick && onStepClick(step.number)
                }
                disabled={!isClickable}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 border-2
                  ${
                    isCompleted
                      ? "bg-indigo-600 border-indigo-600 text-white cursor-pointer hover:bg-indigo-700"
                      : isCurrent
                      ? "bg-white border-indigo-600 text-indigo-600 shadow-md shadow-indigo-100 cursor-default"
                      : "bg-white border-gray-300 text-gray-400 cursor-not-allowed"
                  }`}
              >
                {isCompleted ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  step.number
                )}
              </button>
              <div className="mt-2 text-center">
                <p
                  className={`text-xs font-semibold ${
                    isCurrent
                      ? "text-indigo-600"
                      : isCompleted
                      ? "text-gray-700"
                      : "text-gray-400"
                  }`}
                >
                  {step.title}
                </p>
                <p
                  className={`text-xs mt-0.5 hidden sm:block ${
                    isCurrent ? "text-gray-600" : "text-gray-400"
                  }`}
                >
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
