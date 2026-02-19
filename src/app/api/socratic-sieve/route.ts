import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { message, context } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Wymagane pole: message" },
        { status: 400 }
      );
    }

    const prompt = `Jesteś ekspertem od komunikacji B2B i psychologii decyzji zakupowych.
Przeprowadzasz analizę wiadomości sprzedażowej metodą Sita Sokratesa – stawiasz pytania które ujawniają słabe punkty komunikatu i wskazują drogi poprawy.

Kontekst:
- Odbiorca: ${context?.role || "decydent"}
- Branża: ${context?.industry || "nie określona"}
- Cel komunikacji: ${context?.message || "nie określony"}

Analizowana wiadomość:
"""
${message}
"""

Oceń wiadomość w 6 wymiarach sokratejskich:
1. **Jasność** – Czy przekaz jest jednoznaczny i zrozumiały?
2. **Dowód** – Czy twierdzenia są poparte danymi lub logiką?
3. **Wartość** – Czy wyraźnie pokazuje korzyść dla odbiorcy?
4. **Relevancja** – Czy odnosi się do realnych wyzwań odbiorcy?
5. **Wiarygodność** – Czy buduje zaufanie i nie brzmi jak spam?
6. **Wezwanie do działania** – Czy CTA jest jasne i realistyczne?

Odpowiedz WYŁĄCZNIE w formacie JSON (bez markdown, bez backticks):
{
  "overallScore": 75,
  "summary": "Ogólna ocena wiadomości w 2-3 zdaniach",
  "strengths": ["mocna strona 1", "mocna strona 2"],
  "questions": [
    {
      "dimension": "Jasność",
      "question": "Pytanie sokratejskie odsłaniające problem",
      "issue": "Zidentyfikowany problem (1-2 zdania)",
      "recommendation": "Konkretna rekomendacja poprawy (1-2 zdania)"
    }
  ],
  "improvements": ["obszar do poprawy 1", "obszar do poprawy 2", "obszar do poprawy 3"],
  "improvedMessage": "Ulepszona wersja wiadomości uwzględniająca wszystkie wskazówki (zachowaj zbliżony styl i długość)"
}

Wygeneruj pytania dla KAŻDEGO z 6 wymiarów (tylko te, które wskazują rzeczywiste problemy, min. 3, max. 6).
overallScore to liczba od 0 do 100.`;

    const response = await client.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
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
    console.error("Socratic sieve error:", error);
    return NextResponse.json(
      { error: "Wewnętrzny błąd serwera" },
      { status: 500 }
    );
  }
}
