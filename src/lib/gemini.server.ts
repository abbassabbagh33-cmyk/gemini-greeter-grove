export type ChatTurn = { role: "user" | "model"; text: string };
export type ChatReply = { ok: true; text: string } | { ok: false; error: string };

// Tried in order: the next one is used when the previous one is overloaded, retired or too slow.
const MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest"] as const;
// How long one model may take before the next one is tried.
const MODEL_TIMEOUT_MS = 20_000;

const SYSTEM_INSTRUCTION = `You are Empty Canvas, a warm, friendly assistant. Keep answers clear and to the point.

Whenever the user's message is only a casual greeting or small talk (such as "hello", "hi", "hey" or "how are you"), reply with exactly the following text and nothing else:

Hello! How’s your day? What can I help with since we’re already speaking?

- Want to work on a project?
- Want to talk about anything?
- Or you decide where this chat is going!`;
const endpoint = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
};

export async function askGemini(
  messages: ChatTurn[],
  apiKey: string | undefined,
): Promise<ChatReply> {
  if (!apiKey) {
    return { ok: false, error: "The Gemini key hasn't been added yet, so I can't answer." };
  }

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
    contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    // Lowest thinking level, so answers start arriving right away.
    generationConfig: { thinkingConfig: { thinkingLevel: "minimal" } },
  });

  let response: Response | undefined;
  for (const model of MODELS) {
    try {
      response = await fetch(endpoint(model), {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body,
        signal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
      });
      if (response.status !== 503 && response.status !== 404) break;
    } catch (error) {
      console.error("Gemini request failed", model, error);
      response = undefined;
    }
  }
  if (!response) {
    return { ok: false, error: "Gemini couldn't be reached. Please try again." };
  }

  if (!response.ok) {
    console.error("Gemini error", response.status, await response.text());
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      return { ok: false, error: "Gemini didn't accept the key. Please check it and try again." };
    }
    if (response.status === 429) {
      return { ok: false, error: "Gemini is busy or the key's limit was reached. Try again soon." };
    }
    if (response.status === 503) {
      return { ok: false, error: "Gemini is very busy right now. Please try again in a moment." };
    }
    return { ok: false, error: "Gemini had a problem answering. Please try again." };
  }

  const json = (await response.json()) as GeminiResponse;
  const text = (json.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!text) {
    return { ok: false, error: "Gemini didn't send an answer for that. Try rephrasing." };
  }
  return { ok: true, text };
}
