import type { AiMessage } from "./ai-service";

export const TONES = ["Friendly", "Formal", "Persuasive"] as const;
export type Tone = (typeof TONES)[number];

export function emailPrompt(instructions: string, tone: Tone): AiMessage[] {
  return [
    {
      role: "system",
      content:
        "You write professional workplace emails that are ready to send. Reply with the email only: a subject line, then the body. Do not invent facts, names, dates or figures the user did not give; use a clear [placeholder] instead.",
    },
    { role: "user", content: `Tone: ${tone}\n\nWhat the email should say:\n${instructions}` },
  ];
}

export type ResearchKind = "topic" | "text" | "url";

export function researchPrompt(kind: ResearchKind, input: string): AiMessage[] {
  const system =
    "You are a careful research assistant for professionals. Answer in three sections: Summary, Key insights, Practical recommendations. Never invent information, sources, quotes or statistics. If you are unsure, say so plainly.";
  const user =
    kind === "text"
      ? `Analyse only the article text below. Do not add facts that are not in it.\n\n${input}`
      : kind === "url"
        ? `The user gave this website address: ${input}\n\nYou cannot open websites and have not read this page. Say that clearly first and do not describe its contents. Then offer only what can honestly be said without reading it, and ask the user to paste the article text.`
        : `Research topic: ${input}\n\nUse only what you reliably know, and flag anything that should be checked against a current source.`;
  return [
    { role: "system", content: system },
    { role: "user", content: user },
  ];
}

export const CHAT_SYSTEM: AiMessage = {
  role: "system",
  content:
    "You are a helpful workplace assistant. Help with writing, brainstorming, planning and problem-solving at work. Be concise and practical. Never invent facts; say when you are unsure.",
};
