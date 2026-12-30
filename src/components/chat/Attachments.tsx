import { FileText, Image as ImageIcon, Paperclip, Plus, X } from "lucide-react";
import { useRef, type ChangeEvent } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { readAttachments } from "@/lib/attachments";
import type { ChatFile } from "@/lib/chat-store";

/** The plus button: add a picture from photos, or import a file for Empty Canvas to read. */
export function AttachMenu({
  attached,
  onAdd,
  onProblem,
}: {
  attached: number;
  onAdd: (files: ChatFile[]) => void;
  onProblem: (problem: string | null) => void;
}) {
  const photoInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const picked = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (chosen.length === 0) return;
    const { files, problem } = await readAttachments(chosen, attached);
    if (files.length > 0) onAdd(files);
    onProblem(problem);
  };

  return (
    <>
      <input
        ref={photoInput}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/heic,image/heif"
        multiple
        hidden
        aria-label="Choose a picture"
        onChange={(event) => void picked(event)}
      />
      <input
        ref={fileInput}
        type="file"
        accept=".pdf,.txt,.md,.csv,.json,.html,.xml,.log,application/pdf,text/*"
        multiple
        hidden
        aria-label="Choose a file"
        onChange={(event) => void picked(event)}
      />
      <DropdownMenu>
        <DropdownMenuTrigger
          type="button"
          aria-label="Add a picture or file"
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
        >
          <Plus aria-hidden className="size-6" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-52">
          <DropdownMenuItem className="gap-3 py-2.5 text-base" onSelect={() => photoInput.current?.click()}>
            <ImageIcon aria-hidden className="size-5" />
            Picture from photos
          </DropdownMenuItem>
          <DropdownMenuItem className="gap-3 py-2.5 text-base" onSelect={() => fileInput.current?.click()}>
            <Paperclip aria-hidden className="size-5" />
            Import a file
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

/** Small tags for attached pictures and files; with onRemove each one gets a remove button. */
export function AttachmentChips({
  files,
  onRemove,
}: {
  files: ChatFile[];
  onRemove?: (index: number) => void;
}) {
  if (files.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {files.map((file, index) => (
        <li
          key={`${file.name}-${index}`}
          className="flex max-w-56 items-center gap-2 rounded-xl bg-card py-1 pr-2 pl-1 text-sm text-foreground ring-1 ring-border"
        >
          {file.data && file.mimeType.startsWith("image/") ? (
            <img
              src={`data:${file.mimeType};base64,${file.data}`}
              alt=""
              className="size-9 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <FileText aria-hidden className="size-5" />
            </span>
          )}
          <span className="min-w-0 truncate">{file.name}</span>
          {onRemove ? (
            <button
              type="button"
              aria-label={`Remove ${file.name}`}
              onClick={() => onRemove(index)}
              className="flex size-6 shrink-0 items-center justify-center rounded-full hover:bg-accent"
            >
              <X aria-hidden className="size-4" />
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
