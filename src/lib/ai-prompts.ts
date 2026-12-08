import type { AiMessage, AiTask, Tone } from "./ai-service";

export const TONES = ["Friendly", "Formal", "Persuasive"] as const satisfies readonly Tone[];

export type AiPrompt = { instructions: string; messages: AiMessage[] };

/** Turns what the user asked for into the instructions the model receives. */
export function buildPrompt(task: AiTask): AiPrompt {
  if (task.kind === "email") {
    return {
      instructions:
        "You write professional workplace emails that are ready to send. Reply with the email only: a subject line, then the body, in plain text without markdown. Do not invent facts, names, dates or figures the user did not give; use a clear [placeholder] instead.",
      messages: [
        {
          role: "user",
          content: `Tone: ${task.tone}\n\nWhat the email should say:\n${task.instructions}`,
        },
      ],
    };
  }

  if (task.kind === "research") {
    const content =
      task.source === "text"
        ? `Analyse only the article text below. Base every point on it and do not add facts that are not in it.\n\n${task.input}`
        : task.source === "url"
          ? `The user gave this website address: ${task.input}\n\nYou cannot open websites and have not read this page. Say that clearly first and do not describe or guess its contents. Then ask the user to paste the article text so it can be summarised accurately.`
          : `Research topic: ${task.input}\n\nUse only what you reliably know, and flag anything that should be checked against a current source.`;
    return {
      instructions:
        "You are a careful research assistant for professionals. Answer in plain text with three sections: Summary, Key insights, Practical recommendations. Never invent information, sources, quotes or statistics. If you are unsure or lack the information, say so plainly.",
      messages: [{ role: "user", content }],
    };
  }

  return {
    instructions:
      "You are a helpful workplace assistant. Help with writing, brainstorming, planning and problem-solving at work. Be concise and practical. Never invent facts; say when you are unsure.",
    messages: task.messages,
  };
}
