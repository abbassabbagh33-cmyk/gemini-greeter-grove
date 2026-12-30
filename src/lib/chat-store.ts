import { z } from "zod";

/** Saved conversations live in this browser's storage until the visitor deletes them. */
const STORAGE_KEY = "empty-canvas.chats";

const chatSchema = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  messages: z.array(
    z.object({
      role: z.enum(["user", "model"]),
      text: z.string(),
      files: z.array(z.object({ name: z.string(), mimeType: z.string() })).optional(),
    }),
  ),
});

export type SavedChat = z.infer<typeof chatSchema>;

/** A picture or file attached to a message. `data` (base64) lives only while the chat is open. */
export type ChatFile = { name: string; mimeType: string; data?: string | undefined };
export type ChatMessage = {
  role: "user" | "model";
  text: string;
  files?: ChatFile[] | undefined;
};

// Only the names of attachments are saved: their contents are too big for browser storage.
function toSaved(messages: ChatMessage[]): SavedChat["messages"] {
  return messages.map((message) => ({
    role: message.role,
    text: message.text,
    ...(message.files && message.files.length > 0
      ? { files: message.files.map(({ name, mimeType }) => ({ name, mimeType })) }
      : {}),
  }));
}

/** Every saved chat, most recently changed first. */
export function readChats(): SavedChat[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = z.array(chatSchema).safeParse(JSON.parse(raw ?? "[]"));
    return parsed.success ? parsed.data.sort((a, b) => b.updatedAt - a.updatedAt) : [];
  } catch {
    return [];
  }
}

function writeChats(chats: SavedChat[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
}

export function getChat(id: string): SavedChat | undefined {
  return readChats().find((chat) => chat.id === id);
}

/** Adds the chat, or replaces the saved copy when its title or messages changed. */
export function saveChat(
  input: Omit<SavedChat, "updatedAt" | "messages"> & { messages: ChatMessage[] },
  now = Date.now(),
) {
  const chat = { ...input, messages: toSaved(input.messages) };
  const chats = readChats();
  const existing = chats.find((item) => item.id === chat.id);
  if (
    existing &&
    existing.title === chat.title &&
    JSON.stringify(existing.messages) === JSON.stringify(chat.messages)
  ) {
    return;
  }
  writeChats([{ ...chat, updatedAt: now }, ...chats.filter((item) => item.id !== chat.id)]);
}

export function renameChat(id: string, title: string) {
  const name = title.trim();
  if (!name) return;
  writeChats(readChats().map((chat) => (chat.id === id ? { ...chat, title: name } : chat)));
}

export function deleteChat(id: string) {
  writeChats(readChats().filter((chat) => chat.id !== id));
}

/** The whole conversation as a Markdown document. */
export function chatToMarkdown(chat: SavedChat): string {
  const lines = [`# ${chat.title}`, "", `Saved ${new Date(chat.updatedAt).toLocaleString()}`, ""];
  for (const message of chat.messages) {
    lines.push(`## ${message.role === "user" ? "You" : "Empty Canvas"}`, "", message.text, "");
    for (const file of message.files ?? []) lines.push(`_Attached: ${file.name}_`, "");
  }
  return lines.join("\n");
}

export function chatFileName(chat: SavedChat): string {
  const safe = chat.title
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return `${safe || "chat"}.md`;
}
