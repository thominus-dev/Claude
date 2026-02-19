const ANTHROPIC_BASE_URL =
  process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com";

type Message = { role: string; content: string };

export async function callClaude(
  messages: Message[],
  systemPrompt?: string,
  maxTokens = 1500
) {
  const token = process.env.ANTHROPIC_API_KEY || "";
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "anthropic-version": "2023-06-01",
  };

  // Session ingress tokens (sk-ant-si-*) use Bearer auth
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

export function extractText(response: { content?: Array<{ type: string; text?: string }> }) {
  return response.content?.[0]?.type === "text" ? response.content[0].text ?? "" : "";
}

export function parseJsonResponse(text: string) {
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  return JSON.parse(cleaned);
}
