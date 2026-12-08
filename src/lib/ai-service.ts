/**
 * AI SERVICE INTEGRATION POINT
 * ----------------------------
 * Every AI feature in the app (emails, research, chat) calls generateAiText().
 * The request goes to the app's server (src/lib/ai.functions.ts), which asks a
 * real model through the Lovable AI Gateway. Nothing here is simulated: when the
 * service cannot be reached, the call fails and the screens say so.
 */

export type AiMessage = { role: "user" | "assistant"; content: string };
export type Tone = "Friendly" | "Formal" | "Persuasive";
export type ResearchKind = "topic" | "text" | "url";

export type AiTask =
  | { kind: "email"; instructions: string; tone: Tone }
  | { kind: "research"; source: ResearchKind; input: string }
  | { kind: "chat"; messages: AiMessage[] };

export type AiFailureReason = "not_connected" | "credits" | "busy" | "failed";
export type AiResult = { ok: true; text: string } | { ok: false; reason: AiFailureReason };

/** Sends a task to the server; pages get it from useServerFn(askAi). */
export type AiSender = (input: { data: AiTask }) => Promise<AiResult>;

export class AiNotConnectedError extends Error {
  constructor() {
    super("No AI service is connected yet.");
    this.name = "AiNotConnectedError";
  }
}

const FAILURE_TEXT: Record<Exclude<AiFailureReason, "not_connected">, string> = {
  credits: "The AI allowance for this app has run out, so nothing was generated.",
  busy: "The AI service is busy right now. Please wait a moment and try again.",
  failed: "The AI service could not answer this time, so nothing was generated.",
};

/** The app is wired to the AI Gateway; a failed call still reports itself. */
export function isAiConnected(): boolean {
  return true;
}

export async function generateAiText(task: AiTask, send: AiSender): Promise<string> {
  const result = await send({ data: task });
  if (result.ok) {
    if (result.text.trim() === "") throw new Error(FAILURE_TEXT.failed);
    return result.text.trim();
  }
  if (result.reason === "not_connected") throw new AiNotConnectedError();
  throw new Error(FAILURE_TEXT[result.reason]);
}
