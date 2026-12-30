import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { AttachMenu, AttachmentChips } from "@/components/chat/Attachments";
import { setPendingFiles } from "@/lib/attachments";
import type { ChatFile } from "@/lib/chat-store";

/** Pill-shaped search bar. Typing and pressing Enter opens the chat; clicking only lets you type. */
export function SearchBar() {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<ChatFile[]>([]);
  const [problem, setProblem] = useState<string | null>(null);

  const openChat = () => {
    const q = text.trim();
    if (!q && files.length === 0) return;
    setPendingFiles(files);
    void navigate({ to: "/chat", search: q ? { q } : {} });
  };

  return (
    <div className="group relative w-full">
      <div aria-hidden className="absolute -inset-px rounded-full bg-border" />
      <div
        aria-hidden
        className="absolute -inset-1 rounded-full bg-gemini opacity-0 blur-md transition-opacity duration-300 group-focus-within:opacity-50 group-hover:opacity-50"
      />
      <div
        aria-hidden
        className="absolute -inset-0.5 rounded-full bg-gemini opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100"
      />
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          openChat();
        }}
        className="relative flex h-16 w-full items-center gap-2 rounded-full bg-card pr-6 pl-3 shadow-soft"
      >
        <AttachMenu
          attached={files.length}
          onAdd={(added) => setFiles((current) => [...current, ...added])}
          onProblem={setProblem}
        />
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Ask me Anything!"
          aria-label="Ask me Anything!"
          className="min-w-0 flex-1 bg-transparent text-lg text-foreground outline-hidden placeholder:text-muted-foreground"
        />
        <Search aria-hidden className="size-6 shrink-0 text-muted-foreground" />
      </form>
      <div className="absolute top-full right-0 left-0 mt-4 space-y-2 px-4">
        <AttachmentChips
          files={files}
          onRemove={(index) => setFiles((current) => current.filter((_, i) => i !== index))}
        />
        {problem ? (
          <p role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        ) : null}
      </div>
    </div>
  );
}
