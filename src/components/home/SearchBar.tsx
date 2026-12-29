import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

/** Pill-shaped search bar. Clicking it, or typing and pressing Enter, opens the chat. */
export function SearchBar() {
  const navigate = useNavigate();
  const [text, setText] = useState("");

  const openChat = () => {
    const q = text.trim();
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
        className="relative flex h-16 w-full items-center gap-3 rounded-full bg-card px-6 shadow-soft"
      >
        <Search aria-hidden className="size-6 shrink-0 text-muted-foreground" />
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onClick={openChat}
          placeholder="Ask me Anything!"
          aria-label="Ask me Anything!"
          className="min-w-0 flex-1 bg-transparent text-lg text-foreground outline-hidden placeholder:text-muted-foreground"
        />
      </form>
    </div>
  );
}
