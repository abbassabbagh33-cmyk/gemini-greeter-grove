import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { askGemini } from "./gemini.server";

const inputSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string().min(1).max(20000),
      }),
    )
    .min(1)
    .max(100),
});

export const sendChat = createServerFn({ method: "POST" })
  .inputValidator((data) => inputSchema.parse(data))
  .handler(async ({ data }) => askGemini(data.messages, process.env["GOOGLE_API_KEY"]));
