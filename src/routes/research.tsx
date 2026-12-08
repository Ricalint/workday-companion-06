import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import {
  Card,
  Disclaimer,
  EditableResult,
  FailureNotice,
  NotConnectedNotice,
  PageHeader,
  PrimaryButton,
  fieldClass,
} from "@/components/ai-bits";
import { useAi } from "@/hooks/use-ai";
import type { ResearchKind } from "@/lib/ai-service";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Summaries, key insights and practical recommendations from a topic or article.",
      },
      { property: "og:title", content: "AI Research Assistant" },
      {
        property: "og:description",
        content: "Summaries, key insights and practical recommendations from a topic or article.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResearchPage,
});

const KINDS: { id: ResearchKind; label: string; placeholder: string }[] = [
  { id: "topic", label: "Topic", placeholder: "e.g. Benefits of a four-day work week" },
  { id: "text", label: "Article text", placeholder: "Paste the article text here" },
  { id: "url", label: "Website link", placeholder: "https://example.com/article" },
];

function ResearchPage() {
  const [kind, setKind] = useState<ResearchKind>("topic");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const { loading, failure, run } = useAi();
  const current = KINDS.find((item) => item.id === kind);

  const generate = async () => {
    const text = await run({ kind: "research", source: kind, input: input.trim() });
    if (text !== null) setResult(text);
  };

  return (
    <>
      <PageHeader
        title="AI Research Assistant"
        subtitle="Get a summary, key insights and practical recommendations."
      />
      <NotConnectedNotice />
      <Card>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void generate();
          }}
        >
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="What to research">
            {KINDS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={kind === item.id}
                onClick={() => setKind(item.id)}
                className={cn(
                  "rounded-xl border px-2 py-2 text-sm font-medium transition",
                  kind === item.id
                    ? "border-primary bg-secondary text-primary"
                    : "bg-background hover:bg-accent",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          {kind === "text" ? (
            <textarea
              aria-label="Article text"
              maxLength={30000}
              rows={8}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={current?.placeholder}
              className={fieldClass}
            />
          ) : (
            <input
              aria-label={current?.label}
              type={kind === "url" ? "url" : "text"}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={current?.placeholder}
              className={fieldClass}
            />
          )}
          {kind === "url" && (
            <p className="flex gap-2 rounded-xl bg-accent p-3 text-xs text-accent-foreground">
              <Info className="mt-0.5 size-4 shrink-0" />
              <span>
                This app cannot open websites, so the page itself will not be read. For an accurate
                summary, paste the article text instead.
              </span>
            </p>
          )}
          <FailureNotice failure={failure} />
          <PrimaryButton
            type="submit"
            loading={loading}
            disabled={input.trim() === ""}
            className="w-full sm:w-auto"
          >
            Research
          </PrimaryButton>
        </form>
      </Card>

      {result !== null && (
        <EditableResult
          label="Research results"
          value={result}
          onChange={setResult}
          onRegenerate={() => void generate()}
          loading={loading}
        />
      )}
      <Disclaimer />
    </>
  );
}
