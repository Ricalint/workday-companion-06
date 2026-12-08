/**
 * AI SERVICE INTEGRATION POINT
 * ----------------------------
 * Every AI feature in the app (emails, research, chat) calls generateAiText().
 * Nothing here is simulated: with no AI service connected, calls fail with
 * AiNotConnectedError and the screens say so.
 *
 * To connect a service, set VITE_AI_ENDPOINT to a URL that accepts
 *   POST { messages: [{ role, content }] }
 * and answers with JSON holding the reply as `text`
 * (an OpenAI-style `choices[0].message.content` is also understood).
 * Keep private keys behind that URL, never in this browser code.
 */

export type AiRole = "system" | "user" | "assistant";
export type AiMessage = { role: AiRole; content: string };

export class AiNotConnectedError extends Error {
  constructor() {
    super("No AI service is connected yet.");
    this.name = "AiNotConnectedError";
  }
}

export function getAiEndpoint(): string | null {
  const value: unknown = import.meta.env["VITE_AI_ENDPOINT"];
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

export function isAiConnected(): boolean {
  return getAiEndpoint() !== null;
}

function readReply(data: unknown): string | null {
  if (typeof data !== "object" || data === null) return null;
  const record = data as Record<string, unknown>;
  if (typeof record["text"] === "string") return record["text"];
  const choices = record["choices"];
  if (Array.isArray(choices)) {
    const first: unknown = choices[0];
    if (typeof first === "object" && first !== null) {
      const message = (first as Record<string, unknown>)["message"];
      if (typeof message === "object" && message !== null) {
        const content = (message as Record<string, unknown>)["content"];
        if (typeof content === "string") return content;
      }
    }
  }
  return null;
}

export async function generateAiText(
  messages: AiMessage[],
  endpoint: string | null = getAiEndpoint(),
): Promise<string> {
  if (!endpoint) throw new AiNotConnectedError();

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  if (!response.ok) {
    throw new Error(`The AI service returned an error (${response.status}).`);
  }
  const reply = readReply(await response.json());
  if (!reply || reply.trim() === "") {
    throw new Error("The AI service returned an empty reply.");
  }
  return reply.trim();
}
