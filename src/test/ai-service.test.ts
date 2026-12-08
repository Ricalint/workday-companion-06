import { describe, expect, it, vi } from "vitest";
import { buildPrompt } from "@/lib/ai-prompts";
import { AiNotConnectedError, generateAiText, type AiTask } from "@/lib/ai-service";

const task: AiTask = { kind: "chat", messages: [{ role: "user", content: "Hello" }] };

describe("AI service integration point", () => {
  it("reports 'not connected' instead of making up a reply", async () => {
    const send = vi.fn(async () => ({ ok: false as const, reason: "not_connected" as const }));
    await expect(generateAiText(task, send)).rejects.toBeInstanceOf(AiNotConnectedError);
  });

  it("returns the AI service's own reply", async () => {
    const send = vi.fn(async () => ({ ok: true as const, text: "Real reply" }));
    await expect(generateAiText(task, send)).resolves.toBe("Real reply");
    expect(send).toHaveBeenCalledWith({ data: task });
  });

  it("fails rather than showing an empty reply", async () => {
    const send = vi.fn(async () => ({ ok: true as const, text: "  " }));
    await expect(generateAiText(task, send)).rejects.toThrow("nothing was generated");
  });
});

describe("research prompt", () => {
  it("tells the model it has not opened a website link", () => {
    const prompt = buildPrompt({ kind: "research", source: "url", input: "https://example.com" });
    expect(prompt.messages[0]?.content).toContain("You cannot open websites");
  });
});
