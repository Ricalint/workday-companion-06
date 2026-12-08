import { useCallback, useState } from "react";
import { AiNotConnectedError, generateAiText, type AiMessage } from "@/lib/ai-service";

export type AiFailure = { notConnected: boolean; message: string };

export function useAi() {
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<AiFailure | null>(null);

  const run = useCallback(async (messages: AiMessage[]): Promise<string | null> => {
    setLoading(true);
    setFailure(null);
    try {
      return await generateAiText(messages);
    } catch (error) {
      setFailure({
        notConnected: error instanceof AiNotConnectedError,
        message: error instanceof Error ? error.message : "Something went wrong.",
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, failure, run };
}
