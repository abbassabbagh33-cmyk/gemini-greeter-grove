import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { askGemini } from "./gemini.server";

const inputSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "model"]),
        text: z.string().max(20000),
        files: z
          .array(
            z.object({
              name: z.string().max(300),
              mimeType: z.string().max(100),
              data: z.string().min(1).max(6_000_000),
            }),
          )
          .max(3)
          .optional(),
      }),
    )
    .min(1)
    .max(100),
});

export const sendChat = createServerFn({ method: "POST" })
  .inputValidator((data) => inputSchema.parse(data))
  .handler(async ({ data }) => askGemini(data.messages, process.env["GOOGLE_API_KEY"]));
