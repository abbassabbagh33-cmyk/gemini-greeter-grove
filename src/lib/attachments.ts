import type { ChatFile, ChatMessage } from "./chat-store";

/** Largest picture or file a visitor can attach. */
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_FILES = 3;
// Roughly how much attached data one request may carry (base64 characters).
const SEND_BUDGET = 12_000_000;

const TEXT_FILE = /\.(txt|md|csv|json|html?|xml|js|ts|tsx|py|css|log)$/i;

/** The type Empty Canvas is told a file has, or null when it can't read that kind of file. */
export function sendableType(name: string, type: string): string | null {
  if (/^image\/(png|jpeg|webp|heic|heif)$/.test(type)) return type;
  if (type === "application/pdf") return type;
  if (type.startsWith("text/") || type === "application/json" || TEXT_FILE.test(name)) {
    return "text/plain";
  }
  return null;
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("unreadable file"));
    reader.readAsDataURL(file);
  });
}

/** Reads the chosen pictures or files; `problem` explains any that were left out. */
export async function readAttachments(
  chosen: File[],
  alreadyAttached: number,
): Promise<{ files: ChatFile[]; problem: string | null }> {
  const files: ChatFile[] = [];
  let problem: string | null = null;
  for (const file of chosen) {
    if (alreadyAttached + files.length >= MAX_FILES) {
      problem = `You can attach up to ${MAX_FILES} files per message.`;
      break;
    }
    const mimeType = sendableType(file.name, file.type);
    if (!mimeType) {
      problem = `"${file.name}" is a kind of file Empty Canvas can't read yet. Try a picture, a PDF or a text file.`;
      continue;
    }
    if (file.size > MAX_FILE_BYTES) {
      problem = `"${file.name}" is too big. Files can be up to 4 MB.`;
      continue;
    }
    try {
      files.push({ name: file.name, mimeType, data: await toBase64(file) });
    } catch {
      problem = `"${file.name}" couldn't be read.`;
    }
  }
  return { files, problem };
}

type Turn = {
  role: "user" | "model";
  text: string;
  files?: { name: string; mimeType: string; data: string }[];
};

/** The conversation as it is sent: newest attachments first, older ones dropped once the budget is used. */
export function forSending(messages: ChatMessage[]): Turn[] {
  let left = SEND_BUDGET;
  const turns: Turn[] = [];
  for (const message of [...messages].reverse()) {
    const files: NonNullable<Turn["files"]> = [];
    for (const file of message.files ?? []) {
      if (!file.data || file.data.length > left) continue;
      left -= file.data.length;
      files.push({ name: file.name, mimeType: file.mimeType, data: file.data });
    }
    turns.unshift({
      role: message.role,
      text: message.text,
      ...(files.length > 0 ? { files } : {}),
    });
  }
  return turns;
}

// Files picked on the home screen wait here until the chat page opens and sends them.
let pending: ChatFile[] = [];
export function setPendingFiles(files: ChatFile[]) {
  pending = files;
}
export function takePendingFiles(): ChatFile[] {
  const files = pending;
  pending = [];
  return files;
}
