import { NextRequest, NextResponse } from "next/server";

const ANTHROPIC_BASE_URL = process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com";

async function callClaude(messages: Array<{role: string; content: string}>, systemPrompt?: string, maxTokens = 1500) {
  const token = process.env.ANTHROPIC_API_KEY || "";
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "anthropic-version": "2023-06-01",
  };
  if (token.startsWith("sk-ant-si-")) {
    headers["Authorization"] = `Bearer ${token}`;
  } else {
    headers["x-api-key"] = token;
  }

  const body: Record<string, unknown> = {
    model: "claude-opus-4-5",
    max_tokens: maxTokens,
    messages,
  };
  if (systemPrompt) body.system = systemPrompt;

  const res = await fetch(`${ANTHROPIC_BASE_URL}/v1/messages`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(JSON.stringify(err));
  }
  return await res.json();
}

export async function POST(req: NextRequest) {
  try {
    const { role, industry, message } = await req.json();

    if (!role || !industry || !message) {
      return NextResponse.json(
        { error: "Wymagane pola: role, industry, message" },
        { status: 400 }
      );
    }

    const prompt = `Jesteś ekspertem od B2B sales, content marketingu i trendów rynkowych.
Twoim zadaniem jest stworzenie pomysłu na komunikację sprzedażową.

Dane kontekstu:
- Stanowisko osoby kontaktowanej: ${role}
- Branża: ${industry}
- Cel/Przekaz komunikacji: ${message}

Na podstawie aktualnych trendów rynkowych, wyzwań branżowych i potrzeb osób na stanowisku "${role}" w branży "${industry}", wygeneruj gotowy pomysł na komunikację.

Odpowiedz WYŁĄCZNIE w formacie JSON (bez markdown, bez backticks):
{
  "title": "Krótki, chwytliwy tytuł pomysłu (max 10 słów)",
  "concept": "Opis konceptu komunikacyjnego (2-3 zdania)",
  "trendJustification": "Dlaczego ten temat jest ważny teraz - odniesienie do trendów i wyzwań branżowych (3-4 zdania)",
  "suggestedMessage": "Gotowa wiadomość do wysłania (email lub LinkedIn, 150-200 słów), bezpośrednio do osoby na stanowisku ${role}",
  "keyPoints": ["punkt kluczowy 1", "punkt kluczowy 2", "punkt kluczowy 3"]
}`;

    const response = await callClaude([{ role: "user", content: prompt }]);
    const text = response.content?.[0]?.text || "";

    let parsed;
    try {
      const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        { error: "Błąd parsowania odpowiedzi AI", raw: text },
        { status: 500 }
      );
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Generate idea error:", error);
    return NextResponse.json(
      { error: "Wewnętrzny błąd serwera" },
      { status: 500 }
    );
  }
}
