export interface IdeaGeneratorInput {
  role: string;
  industry: string;
  message: string;
}

export interface GeneratedIdea {
  title: string;
  concept: string;
  trendJustification: string;
  suggestedMessage: string;
  keyPoints: string[];
}

export interface FineTuneMessage {
  role: "user" | "assistant";
  content: string;
}

export interface FineTuneInput {
  currentMessage: string;
  instruction: string;
  history: FineTuneMessage[];
  context: IdeaGeneratorInput;
}

export interface FineTuneOutput {
  updatedMessage: string;
  explanation: string;
}

export interface SocraticQuestion {
  question: string;
  dimension: string;
  issue: string;
  recommendation: string;
}

export interface SocraticSieveOutput {
  overallScore: number;
  summary: string;
  questions: SocraticQuestion[];
  improvedMessage: string;
  strengths: string[];
  improvements: string[];
}
