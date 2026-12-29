import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUp, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { z } from "zod";

import { getChat, saveChat } from "@/lib/chat-store";
import { sendChat } from "@/lib/chat.functions";

type Message = { role: "user" | "model"; text: string };

export const Route = createFileRoute("/chat")({
  validateSearch: z.object({ q: z.string().optional(), id: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Chat — Empty Canvas" },
      { name: "description", content: "Chat with Gemini in Empty Canvas." },
      { property: "og:title", content: "Chat — Empty Canvas" },
      { property: "og:description", content: "Chat with Gemini in Empty Canvas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  const { q, id } = Route.useSearch();
  const navigate = Route.useNavigate();
  const send = useServerFn(sendChat);

  const [title, setTitle] = useState("Chat");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const chatRef = useRef<{ id: string; createdAt: number } | null>(null);

  const ask = useMutation({
    mutationFn: (history: Message[]) => send({ data: { messages: history } }),
    onSuccess: (reply) => {
      if (reply.ok) {
        setMessages((current) => [...current, { role: "model", text: reply.text }]);
      } else {
        setProblem(reply.error);
      }
    },
    onError: () => setProblem("Something went wrong. Please try again."),
  });

  const submit = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || ask.isPending) return;
    if (!chatRef.current) {
      const newId = crypto.randomUUID();
      chatRef.current = { id: newId, createdAt: Date.now() };
      void navigate({ to: ".", search: { id: newId }, replace: true });
    }
    const history: Message[] = [...messages, { role: "user", text: trimmed }];
    setMessages(history);
    setDraft("");
    setProblem(null);
    ask.mutate(history);
  };

  // A message typed on the home screen arrives in the address and is sent once.
  useEffect(() => {
    if (startedRef.current || !q) return;
    startedRef.current = true;
    submit(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  // Opening a chat from History brings back its name and messages.
  useEffect(() => {
    if (!id || chatRef.current?.id === id) return;
    const saved = getChat(id);
    if (!saved) return;
    chatRef.current = { id: saved.id, createdAt: saved.createdAt };
    setTitle(saved.title);
    setMessages(saved.messages);
  }, [id]);

  // Every change to the conversation or its name is saved on this device.
  useEffect(() => {
    const chat = chatRef.current;
    if (!chat || messages.length === 0) return;
    saveChat({ ...chat, title: title.trim() || "Chat", messages });
  }, [messages, title]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, ask.isPending, problem]);

  return (
    <main className="page-in flex h-dvh flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center gap-4 px-6">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={() => setTitle((current) => current.trim() || "Chat")}
          aria-label="Chat name"
          className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 text-2xl font-medium text-foreground outline-hidden hover:bg-accent focus:bg-accent"
        />
        <Link
          to="/"
          aria-label="Close chat"
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent"
        >
          <X aria-hidden className="size-6" />
        </Link>
      </header>
      <hr className="shrink-0 border-border" />

      <section aria-label="Conversation" className="flex-1 overflow-y-auto px-6 py-8">
        <div className="mx-auto flex max-w-3xl flex-col gap-5">
          {messages.length === 0 && !ask.isPending ? (
            <p className="pt-24 text-center text-lg text-muted-foreground">
              Type a message below to start talking with Gemini.
            </p>
          ) : null}

          {messages.map((message, index) =>
            message.role === "user" ? (
              <p
                key={index}
                className="max-w-[80%] self-end rounded-3xl rounded-br-md bg-primary px-5 py-3 text-lg whitespace-pre-wrap text-primary-foreground"
              >
                {message.text}
              </p>
            ) : (
              <div
                key={index}
                className="max-w-[85%] space-y-3 self-start rounded-3xl rounded-bl-md bg-secondary px-5 py-3 text-lg leading-relaxed text-secondary-foreground [&_code]:rounded [&_code]:bg-background [&_code]:px-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-background [&_pre]:p-3 [&_pre]:text-base [&_ul]:list-disc [&_ul]:pl-6"
              >
                <ReactMarkdown>{message.text}</ReactMarkdown>
              </div>
            ),
          )}

          {ask.isPending ? (
            <p role="status" className="self-start px-2 text-lg text-muted-foreground">
              Gemini is thinking…
            </p>
          ) : null}

          {problem ? (
            <p
              role="alert"
              className="self-start rounded-2xl border border-destructive/40 px-5 py-3 text-base text-destructive"
            >
              {problem}
            </p>
          ) : null}
          <div ref={endRef} />
        </div>
      </section>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(draft);
        }}
        className="shrink-0 px-6 pb-6"
      >
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-2 rounded-full bg-background pr-2 pl-6 ring-1 ring-border focus-within:ring-2 focus-within:ring-ring">
          <input
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask me Anything!"
            aria-label="Message"
            className="min-w-0 flex-1 bg-transparent text-lg text-foreground outline-hidden placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!draft.trim() || ask.isPending}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
          >
            <ArrowUp aria-hidden className="size-5" />
          </button>
        </div>
      </form>
    </main>
  );
}
