import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { currentMessage, instruction, history, context } = await req.json();

    if (!currentMessage || !instruction) {
      return NextResponse.json(
        { error: "Wymagane pola: currentMessage, instruction" },
        { status: 400 }
      );
    }

    const systemPrompt = `Jesteś ekspertem od copywritingu B2B i komunikacji sprzedażowej.
Pomagasz doskonalić wiadomości kierowane do ${context?.role || "decydentów"} w branży ${context?.industry || "biznesowej"}.
Twoje poprawki zawsze zachowują oryginalny cel i kontekst, ale ulepszają wydzwięk, perswazję i trafność.
Odpowiadaj WYŁĄCZNIE w formacie JSON (bez markdown, bez backticks).`;

    const historyMessages: Array<{ role: "user" | "assistant"; content: string }> =
      (history || []).map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    const userMessage = `Aktualna wiadomość:
"""
${currentMessage}
"""

Instrukcja edycji: ${instruction}

Zedytuj wiadomość zgodnie z instrukcją. Odpowiedz w formacie JSON:
{
  "updatedMessage": "poprawiona wiadomość (zachowaj zbliżoną długość, chyba że instrukcja mówi inaczej)",
  "explanation": "krótkie wyjaśnienie co i dlaczego zmieniłeś (2-3 zdania)"
}`;

    const messages: Array<{ role: "user" | "assistant"; content: string }> = [
      ...historyMessages,
      { role: "user", content: userMessage },
    ];

    const response = await client.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 1200,
      system: systemPrompt,
      messages,
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";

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
    console.error("Finetune error:", error);
    return NextResponse.json(
      { error: "Wewnętrzny błąd serwera" },
      { status: 500 }
    );
  }
}
