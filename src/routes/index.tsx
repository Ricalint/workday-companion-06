import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileSearch, Mail, MessagesSquare } from "lucide-react";
import { Disclaimer, NotConnectedNotice } from "@/components/ai-bits";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Write emails, research topics and get workplace help with AI, all in one place.",
      },
      { property: "og:title", content: "AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content: "Write emails, research topics and get workplace help with AI, all in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const FEATURES = [
  {
    to: "/email",
    icon: Mail,
    title: "Smart Email Generator",
    text: "Turn a few notes into a polished email in a friendly, formal or persuasive tone.",
  },
  {
    to: "/research",
    icon: FileSearch,
    title: "AI Research Assistant",
    text: "Get summaries, key insights and practical recommendations from a topic or article.",
  },
  {
    to: "/chat",
    icon: MessagesSquare,
    title: "AI Workplace Chatbot",
    text: "Ask questions and get help with writing, brainstorming, planning and problem-solving.",
  },
] as const;

function Dashboard() {
  return (
    <>
      <section className="mb-6 rounded-3xl bg-brand-gradient p-6 text-primary-foreground shadow-soft sm:p-10">
        <p className="text-sm font-medium opacity-90">Welcome back</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-4xl">
          Your everyday work, made simpler.
        </h1>
        <p className="mt-3 max-w-xl text-sm opacity-90 sm:text-base">
          Draft emails, research faster and think through problems with your AI workplace
          assistant.
        </p>
      </section>

      <NotConnectedNotice />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <Link
            key={feature.to}
            to={feature.to}
            className="group flex flex-col rounded-2xl border bg-card p-5 shadow-soft transition duration-200 hover:-translate-y-1 hover:border-primary/40"
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
              <feature.icon className="size-5" />
            </span>
            <h2 className="mt-4 font-semibold">{feature.title}</h2>
            <p className="mt-1 flex-1 text-sm text-muted-foreground">{feature.text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Open
              <ArrowRight className="size-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>

      <Disclaimer />
    </>
  );
}
