import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { runAiTask } from "./ai.server";

const text = (max: number) => z.string().trim().min(1).max(max);

const taskSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("email"),
    instructions: text(4000),
    tone: z.enum(["Friendly", "Formal", "Persuasive"]),
  }),
  z.object({
    kind: z.literal("research"),
    source: z.enum(["topic", "text", "url"]),
    input: text(30000),
  }),
  z.object({
    kind: z.literal("chat"),
    messages: z
      .array(z.object({ role: z.enum(["user", "assistant"]), content: text(8000) }))
      .min(1)
      .max(40),
  }),
]);

export const askAi = createServerFn({ method: "POST" })
  .inputValidator((data) => taskSchema.parse(data))
  .handler(async ({ data }) => runAiTask(data));
