import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, MessageSquare, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  chatFileName,
  chatToMarkdown,
  deleteChat,
  readChats,
  renameChat,
  type SavedChat,
} from "@/lib/chat-store";
import { deliverFile } from "@/lib/download";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — Empty Canvas" },
      { name: "description", content: "Your saved chats in Empty Canvas." },
      { property: "og:title", content: "History — Empty Canvas" },
      { property: "og:description", content: "Your saved chats in Empty Canvas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

const actionClass =
  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-base font-medium text-foreground ring-1 ring-border transition-colors hover:bg-accent";

function HistoryPage() {
  // Saved chats live in this browser, so they are read after the page opens.
  const [chats, setChats] = useState<SavedChat[] | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const [deleting, setDeleting] = useState<SavedChat | null>(null);

  useEffect(() => setChats(readChats()), []);

  const finishRename = () => {
    if (!renaming) return;
    renameChat(renaming.id, renaming.title);
    setRenaming(null);
    setChats(readChats());
  };

  return (
    <main className="page-in flex min-h-dvh flex-col bg-background">
      <header className="flex h-16 items-center justify-between px-6">
        <h1 className="text-2xl font-medium text-foreground">History</h1>
        <Link
          to="/"
          aria-label="Back to home"
          className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent"
        >
          <X aria-hidden className="size-6" />
        </Link>
      </header>
      <hr className="border-border" />

      {chats && chats.length === 0 ? (
        <p className="flex flex-1 items-center justify-center px-6 text-center text-lg text-muted-foreground">
          No content has been made yet
        </p>
      ) : null}

      {chats && chats.length > 0 ? (
        <ul className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-6 py-8">
          {chats.map((chat) => (
            <li
              key={chat.id}
              className="flex flex-col gap-4 rounded-3xl bg-card p-5 ring-1 ring-border lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="min-w-0 flex-1">
                {renaming?.id === chat.id ? (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      finishRename();
                    }}
                  >
                    <input
                      autoFocus
                      value={renaming.title}
                      onChange={(event) => setRenaming({ id: chat.id, title: event.target.value })}
                      onBlur={finishRename}
                      aria-label="Chat name"
                      className="w-full rounded-md bg-accent px-2 py-1 text-xl font-medium text-foreground outline-hidden ring-2 ring-ring"
                    />
                  </form>
                ) : (
                  <h2 className="truncate text-xl font-medium text-foreground">{chat.title}</h2>
                )}
                <p className="mt-1 text-base text-muted-foreground">
                  {new Date(chat.updatedAt).toLocaleString([], {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link to="/chat" search={{ id: chat.id }} className={actionClass}>
                  <MessageSquare aria-hidden className="size-4" />
                  Open
                </Link>
                <button
                  type="button"
                  onClick={() => setRenaming({ id: chat.id, title: chat.title })}
                  className={actionClass}
                >
                  <Pencil aria-hidden className="size-4" />
                  Rename
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void deliverFile(
                      new Blob([chatToMarkdown(chat)], { type: "text/markdown;charset=utf-8" }),
                      chatFileName(chat),
                    )
                  }
                  className={actionClass}
                >
                  <Download aria-hidden className="size-4" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(chat)}
                  className={`${actionClass} text-destructive`}
                >
                  <Trash2 aria-hidden className="size-4" />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this chat?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleting?.title}” will be removed from this device for good.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleting) deleteChat(deleting.id);
                setChats(readChats());
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
