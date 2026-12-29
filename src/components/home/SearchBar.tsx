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
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        openChat();
      }}
      className="flex h-16 w-full items-center gap-3 rounded-full bg-card px-6 shadow-soft ring-1 ring-border transition-shadow focus-within:ring-2 focus-within:ring-ring"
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
  );
}
