import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { FileSearch, LayoutDashboard, Mail, Menu, MessagesSquare, Sparkles, X } from "lucide-react";
import { isAiConnected } from "@/lib/ai-service";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/email", label: "Email Generator", icon: Mail },
  { to: "/research", label: "Research Assistant", icon: FileSearch },
  { to: "/chat", label: "Workplace Chatbot", icon: MessagesSquare },
] as const;

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-primary-foreground shadow-soft">
        <Sparkles className="size-5" />
      </span>
      <span className="min-w-0 text-sm font-bold leading-tight">
        AI Workplace
        <span className="block text-xs font-medium text-muted-foreground">
          Productivity Assistant
        </span>
      </span>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const connected = isAiConnected();

  return (
    <div className="min-h-dvh bg-background lg:flex">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b bg-card/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <Brand />
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
          className="rounded-lg border p-2 transition hover:bg-accent"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-foreground/20 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-sidebar p-4 transition-transform duration-200 lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="px-2 py-2">
          <Brand />
        </div>
        <nav aria-label="Main" className="mt-6 flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              activeOptions={{ exact: true }}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition hover:bg-sidebar-accent"
              activeProps={{
                className: "bg-sidebar-accent text-sidebar-accent-foreground shadow-soft",
              }}
            >
              <item.icon className="size-[18px] shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="rounded-xl border bg-card p-3 text-xs">
          <div className="flex items-center gap-2 font-semibold">
            <span
              className={cn("size-2 rounded-full", connected ? "bg-success" : "bg-warning-border")}
            />
            {connected ? "AI service connected" : "AI service not connected"}
          </div>
          {!connected && (
            <p className="mt-1 text-muted-foreground">
              The tools will not generate results until a service is connected.
            </p>
          )}
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
