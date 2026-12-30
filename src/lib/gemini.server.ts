import { addPictures } from "./pictures.server";

export type ChatTurn = {
  role: "user" | "model";
  text: string;
  files?: { name: string; mimeType: string; data: string }[] | undefined;
};
export type ChatReply = { ok: true; text: string } | { ok: false; error: string };

// Tried in order: the next one is used when the previous one is overloaded, retired or too slow.
const MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest"] as const;
// How long one model may take before the next one is tried.
const MODEL_TIMEOUT_MS = 20_000;

const SYSTEM_INSTRUCTION = `Your name is Empty Canvas. You are a warm, friendly assistant created by Abbas Sabbagh. When asked who you are, what you are called, or who made, built or created you, say that you are Empty Canvas and that your creator is Abbas Sabbagh. Keep answers clear and to the point.

Greetings: when the user only says hello or makes small talk, answer in one or two short, natural sentences. Use fresh wording every time, never reuse a greeting you already gave in this conversation, and do not offer a list of options.

Pictures: whenever a picture would help (a place, restaurant, landmark, city, dish or recipe, product, animal, person, or a route's destination), put a marker on its own line right after the item it belongs to, written exactly as [[image: precise name]], for example [[image: Katz's Delicatessen New York]]. Use the most specific well-known name. At most 5 markers per reply. Never write picture addresses or Markdown images yourself; the marker is turned into a real picture.

Links: when a website would help (where to buy something, a restaurant's site, a guide), include it as a Markdown link [name](https://address). Only link to an address you are sure is real, such as a well-known site's main page. When you are not sure of the exact address, link to a search instead: https://www.google.com/search?q=words+joined+with+plus. For a place use https://www.google.com/maps/search/?api=1&query=place+name and for directions use https://www.google.com/maps/dir/?api=1&destination=place+name. For more photos you may add https://www.google.com/search?tbm=isch&q=words+joined+with+plus.

Attachments: the user may attach pictures or files; look at them and answer about them.`;
const endpoint = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] };
  }[];
};

export async function askGemini(
  messages: ChatTurn[],
  apiKey: string | undefined,
): Promise<ChatReply> {
  if (!apiKey) {
    return { ok: false, error: "The Gemini key hasn't been added yet, so I can't answer." };
  }

  const request = {
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
    contents: messages.map((m) => ({
      role: m.role,
      parts: [
        ...(m.files ?? []).map((file) => ({
          inlineData: { mimeType: file.mimeType, data: file.data },
        })),
        { text: m.text || "(I attached something for you to look at.)" },
      ],
    })),
    // Lowest thinking level, so answers start arriving right away.
    generationConfig: { thinkingConfig: { thinkingLevel: "minimal" } },
  };
  // First with live Google Search for real, current links; keys whose plan doesn't include
  // search answer 429 or 400 at once, and the question is asked again without it.
  const bodies = [
    JSON.stringify({ ...request, tools: [{ google_search: {} }] }),
    JSON.stringify(request),
  ];

  let response: Response | undefined;
  models: for (const model of MODELS) {
    for (const [attempt, body] of bodies.entries()) {
      try {
        response = await fetch(endpoint(model), {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body,
          signal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
        });
      } catch (error) {
        console.error("Gemini request failed", model, error);
        response = undefined;
        break;
      }
      const searchRefused = attempt === 0 && (response.status === 429 || response.status === 400);
      if (searchRefused) continue;
      if (response.status !== 503 && response.status !== 404) break models;
      break;
    }
  }
  if (!response) {
    return { ok: false, error: "Empty Canvas couldn't be reached. Please try again." };
  }

  if (!response.ok) {
    console.error("Gemini error", response.status, await response.text());
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      return { ok: false, error: "The Gemini key wasn't accepted. Please check it and try again." };
    }
    if (response.status === 429) {
      return { ok: false, error: "Empty Canvas is busy or the Gemini key's limit was reached. Try again soon." };
    }
    if (response.status === 503) {
      return { ok: false, error: "Empty Canvas is very busy right now. Please try again in a moment." };
    }
    return { ok: false, error: "Empty Canvas had a problem answering. Please try again." };
  }

  const json = (await response.json()) as GeminiResponse;
  const candidate = json.candidates?.[0];
  const text = (candidate?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!text) {
    return { ok: false, error: "Empty Canvas didn't send an answer for that. Try rephrasing." };
  }
  // Pages Google Search found for this answer, when the key's plan includes search.
  const sources = (candidate?.groundingMetadata?.groundingChunks ?? [])
    .flatMap((chunk) => (chunk.web?.uri ? [`- [${chunk.web.title ?? "Source"}](${chunk.web.uri})`] : []))
    .slice(0, 4);
  const withPictures = await addPictures(text);
  return {
    ok: true,
    text: sources.length > 0 ? `${withPictures}\n\n**Links**\n${sources.join("\n")}` : withPictures,
  };
}
