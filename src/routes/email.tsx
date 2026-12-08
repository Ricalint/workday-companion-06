import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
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
import { TONES } from "@/lib/ai-prompts";
import type { Tone } from "@/lib/ai-service";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Generate professional emails in a friendly, formal or persuasive tone.",
      },
      { property: "og:title", content: "Smart Email Generator" },
      {
        property: "og:description",
        content: "Generate professional emails in a friendly, formal or persuasive tone.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmailPage,
});

function EmailPage() {
  const [instructions, setInstructions] = useState("");
  const [tone, setTone] = useState<Tone>("Friendly");
  const [email, setEmail] = useState<string | null>(null);
  const { loading, failure, run } = useAi();

  const generate = async () => {
    const result = await run({ kind: "email", instructions: instructions.trim(), tone });
    if (result !== null) setEmail(result);
  };

  return (
    <>
      <PageHeader
        title="Smart Email Generator"
        subtitle="Describe what you need to say and choose a tone."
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
          <div>
            <label htmlFor="instructions" className="mb-1.5 block text-sm font-semibold">
              What should the email say?
            </label>
            <textarea
              id="instructions"
              maxLength={4000}
              rows={5}
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              placeholder="e.g. Ask Priya to move Thursday's project review to next Monday at 10am"
              className={fieldClass}
            />
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold">Tone</legend>
            <div className="grid grid-cols-3 gap-2">
              {TONES.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={tone === option}
                  onClick={() => setTone(option)}
                  className={cn(
                    "rounded-xl border px-2 py-2 text-sm font-medium transition",
                    tone === option
                      ? "border-primary bg-secondary text-primary"
                      : "bg-background hover:bg-accent",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          <FailureNotice failure={failure} />
          <PrimaryButton
            type="submit"
            loading={loading}
            disabled={instructions.trim() === ""}
            className="w-full sm:w-auto"
          >
            Generate email
          </PrimaryButton>
        </form>
      </Card>

      {email !== null && (
        <EditableResult
          label="Your email"
          value={email}
          onChange={setEmail}
          onRegenerate={() => void generate()}
          loading={loading}
        />
      )}
      <Disclaimer />
    </>
  );
}
