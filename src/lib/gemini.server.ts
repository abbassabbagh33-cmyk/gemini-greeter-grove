export type ChatTurn = { role: "user" | "model"; text: string };
export type ChatReply = { ok: true; text: string } | { ok: false; error: string };

// Tried in order: the next one is used when Gemini reports the previous one as overloaded.
const MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"] as const;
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
    contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
  });

  let response: Response | undefined;
  try {
    for (const model of MODELS) {
      response = await fetch(endpoint(model), {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body,
      });
      if (response.status !== 503) break;
    }
  } catch (error) {
    console.error("Gemini request failed", error);
    return { ok: false, error: "Gemini couldn't be reached. Please try again." };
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
