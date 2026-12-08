import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import { Loader2, Send } from "lucide-react";
import {
  CopyButton,
  Disclaimer,
  FailureNotice,
  NotConnectedNotice,
  PageHeader,
  RegenerateButton,
} from "@/components/ai-bits";
import { useAi } from "@/hooks/use-ai";
import { CHAT_SYSTEM } from "@/lib/ai-prompts";
import type { AiMessage } from "@/lib/ai-service";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Workplace Chatbot — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Chat with an AI assistant about writing, brainstorming, planning and problems.",
      },
      { property: "og:title", content: "AI Workplace Chatbot" },
      {
        property: "og:description",
        content: "Chat with an AI assistant about writing, brainstorming, planning and problems.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const STARTERS = [
  "Help me plan my week",
  "Brainstorm ideas for a team offsite",
  "How do I give difficult feedback?",
];

function ChatPage() {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [draft, setDraft] = useState("");
  const { loading, failure, run } = useAi();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, loading, failure]);

  // Sends the whole conversation each time: the AI service keeps no memory.
  const ask = async (history: AiMessage[]) => {
    setMessages(history);
    const reply = await run([CHAT_SYSTEM, ...history]);
    if (reply !== null) setMessages([...history, { role: "assistant", content: reply }]);
  };

  const send = (text: string) => {
    const content = text.trim();
    if (content === "" || loading) return;
    setDraft("");
    void ask([...messages, { role: "user", content }]);
  };

  const last = messages[messages.length - 1];
  const regenerate = () => {
    if (loading) return;
    void ask(last?.role === "assistant" ? messages.slice(0, -1) : messages);
  };

  return (
    <>
      <PageHeader
        title="AI Workplace Chatbot"
        subtitle="Ask for help with writing, brainstorming, planning and problem-solving."
      />
      <NotConnectedNotice />
      <div className="flex h-[65dvh] min-h-96 flex-col rounded-2xl border bg-card shadow-soft">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-muted-foreground">Start with a question, or try one:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => send(starter)}
                    className="rounded-full border bg-background px-3 py-1.5 text-xs font-medium transition hover:bg-accent"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((message, index) => {
            const isUser = message.role === "user";
            return (
              <div key={index} className={cn("flex flex-col", isUser ? "items-end" : "items-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    isUser
                      ? "bg-brand-gradient text-primary-foreground"
                      : "chat-markdown bg-secondary text-secondary-foreground",
                  )}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  ) : (
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  )}
                </div>
                {!isUser && (
                  <div className="mt-1.5 flex gap-2">
                    <CopyButton text={message.content} />
                    {index === messages.length - 1 && (
                      <RegenerateButton onClick={regenerate} loading={loading} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {loading && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Thinking…
            </p>
          )}
          {failure && !loading && (
            <div className="space-y-2">
              <FailureNotice failure={failure} />
              {!failure.notConnected && <RegenerateButton onClick={regenerate} loading={loading} />}
            </div>
          )}
          <div ref={endRef} />
        </div>
        <form
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t p-3"
          onSubmit={(event) => {
            event.preventDefault();
            send(draft);
          }}
        >
          <input
            aria-label="Your message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Type your message…"
            className="min-w-0 rounded-xl border bg-background px-3 py-2.5 text-sm outline-hidden focus:ring-3 focus:ring-ring/40"
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={draft.trim() === "" || loading}
            className="flex size-11 items-center justify-center rounded-xl bg-brand-gradient text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            <Send className="size-4" />
          </button>
        </form>
      </div>
      <Disclaimer />
    </>
  );
}
