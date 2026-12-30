import { beforeEach, describe, expect, it } from "vitest";

import {
  chatFileName,
  chatToMarkdown,
  deleteChat,
  getChat,
  readChats,
  renameChat,
  saveChat,
} from "@/lib/chat-store";

const chat = {
  id: "a",
  title: "Trip ideas",
  createdAt: 1,
  messages: [
    { role: "user" as const, text: "Where should I go?" },
    { role: "model" as const, text: "Try Lisbon." },
  ],
};

describe("saved chats", () => {
  beforeEach(() => window.localStorage.clear());

  it("keeps a chat until it is deleted", () => {
    saveChat(chat, 10);
    expect(readChats()).toHaveLength(1);
    expect(getChat("a")?.messages).toEqual(chat.messages);

    deleteChat("a");
    expect(readChats()).toEqual([]);
  });

  it("lists the most recently changed chat first", () => {
    saveChat(chat, 10);
    saveChat({ ...chat, id: "b", title: "Recipes" }, 20);
    expect(readChats().map((item) => item.id)).toEqual(["b", "a"]);
  });

  it("renames a chat and ignores an empty name", () => {
    saveChat(chat, 10);
    renameChat("a", "  Summer trip ");
    expect(getChat("a")?.title).toBe("Summer trip");
    renameChat("a", "   ");
    expect(getChat("a")?.title).toBe("Summer trip");
  });

  it("exports the title and every message to a Markdown file", () => {
    saveChat(chat, 10);
    const saved = getChat("a");
    if (!saved) throw new Error("chat was not saved");
    const text = chatToMarkdown(saved);
    expect(text).toContain("# Trip ideas");
    expect(text).toContain("## You\n\nWhere should I go?");
    expect(text).toContain("## Empty Canvas\n\nTry Lisbon.");
    expect(chatFileName(saved)).toBe("Trip-ideas.md");
  });

  it("saves the names of attached files but not their contents", () => {
    saveChat(
      {
        ...chat,
        messages: [
          {
            role: "user",
            text: "What is this?",
            files: [{ name: "cat.png", mimeType: "image/png", data: "AAAA" }],
          },
        ],
      },
      10,
    );
    expect(getChat("a")?.messages[0]?.files).toEqual([{ name: "cat.png", mimeType: "image/png" }]);
    expect(window.localStorage.getItem("empty-canvas.chats")).not.toContain("AAAA");
  });
});
