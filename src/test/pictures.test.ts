import { describe, expect, it } from "vitest";

import { sendableType } from "@/lib/attachments";
import { addPictures } from "@/lib/pictures.server";

describe("pictures in replies", () => {
  it("shows a found picture and removes a marker with no picture", async () => {
    const find = async (subject: string) =>
      subject === "Eiffel Tower" ? "https://img.example/eiffel_(1).jpg" : null;
    const text = await addPictures(
      "Visit the tower.\n[[image: Eiffel Tower]]\nAnd this.\n[[image: Nowhere Cafe]]",
      find,
    );
    expect(text).toContain("![Eiffel Tower](https://img.example/eiffel_%281%29.jpg)");
    expect(text).not.toContain("[[image");
    expect(text).not.toContain("Nowhere Cafe");
  });
});

describe("attachments", () => {
  it("accepts pictures, PDFs and text files and refuses other kinds", () => {
    expect(sendableType("photo.jpg", "image/jpeg")).toBe("image/jpeg");
    expect(sendableType("menu.pdf", "application/pdf")).toBe("application/pdf");
    expect(sendableType("notes.md", "")).toBe("text/plain");
    expect(sendableType("song.mp3", "audio/mpeg")).toBeNull();
  });
});
