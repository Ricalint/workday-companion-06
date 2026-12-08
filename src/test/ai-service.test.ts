import { afterEach, describe, expect, it, vi } from "vitest";
import { AiNotConnectedError, generateAiText } from "@/lib/ai-service";

const messages = [{ role: "user" as const, content: "Hello" }];

afterEach(() => vi.unstubAllGlobals());

describe("AI service integration point", () => {
  it("refuses to answer, and calls nothing, when no AI service is connected", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(generateAiText(messages, null)).rejects.toBeInstanceOf(AiNotConnectedError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns the connected service's own reply", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ text: "Real reply" }))),
    );
    await expect(generateAiText(messages, "https://ai.example/chat")).resolves.toBe("Real reply");
  });
});
