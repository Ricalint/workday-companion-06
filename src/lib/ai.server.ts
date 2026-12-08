import {
  AuthenticationError,
  ConfigurationError,
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "@lovable.dev/ai-gateway";
import { buildPrompt } from "./ai-prompts";
import type { AiResult, AiTask } from "./ai-service";

/** Asks the model through the Lovable AI Gateway and returns its full reply. */
export async function runAiTask(task: AiTask): Promise<AiResult> {
  const prompt = buildPrompt(task);
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: prompt.instructions,
      input: prompt.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    });
    let text = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
    }
    return { ok: true, text };
  } catch (error) {
    if (!(error instanceof GatewayError)) throw error;
    console.error("AI Gateway call failed", error.toJSON());
    if (error instanceof ConfigurationError || error instanceof AuthenticationError) {
      return { ok: false, reason: "not_connected" };
    }
    if (error instanceof PaymentRequiredError) return { ok: false, reason: "credits" };
    if (error instanceof RateLimitError) return { ok: false, reason: "busy" };
    return { ok: false, reason: "failed" };
  }
}
