import { useCallback, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { askAi } from "@/lib/ai.functions";
import { AiNotConnectedError, generateAiText, type AiTask } from "@/lib/ai-service";

export type AiFailure = { notConnected: boolean; message: string };

export function useAi() {
  const send = useServerFn(askAi);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<AiFailure | null>(null);

  const run = useCallback(
    async (task: AiTask): Promise<string | null> => {
      setLoading(true);
      setFailure(null);
      try {
        return await generateAiText(task, send);
      } catch (error) {
        const known = error instanceof AiNotConnectedError || error instanceof Error;
        setFailure({
          notConnected: error instanceof AiNotConnectedError,
          message:
            known && error.message.startsWith("The AI")
              ? error.message
              : "Something went wrong, so nothing was generated. Please try again.",
        });
        return null;
      } finally {
        setLoading(false);
      }
    },
    [send],
  );

  return { loading, failure, run };
}
