import { useState, type ReactNode } from "react";
import { Check, Copy, Loader2, PlugZap, RefreshCw, ShieldAlert, TriangleAlert } from "lucide-react";
import { isAiConnected } from "@/lib/ai-service";
import type { AiFailure } from "@/hooks/use-ai";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground sm:text-base">{subtitle}</p>
    </header>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border bg-card p-5 shadow-soft sm:p-6", className)}>
      {children}
    </div>
  );
}

export function NotConnectedNotice() {
  if (isAiConnected()) return null;
  return (
    <div
      role="status"
      className="mb-5 flex gap-3 rounded-2xl border border-warning-border bg-warning p-4 text-sm text-warning-foreground"
    >
      <PlugZap className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0">
        <p className="font-semibold">AI service not connected</p>
        <p className="mt-0.5">
          This tool is ready, but no AI service is connected yet, so it cannot generate anything.
          Nothing shown here is faked — results will appear once a service is connected.
        </p>
      </div>
    </div>
  );
}

export function FailureNotice({ failure }: { failure: AiFailure | null }) {
  if (!failure) return null;
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-xl border border-warning-border bg-warning p-3 text-sm text-warning-foreground"
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" />
      <p className="min-w-0">
        {failure.notConnected
          ? "Nothing was generated: no AI service is connected yet."
          : failure.message}
      </p>
    </div>
  );
}

export function Disclaimer() {
  return (
    <p className="mt-6 flex gap-2 text-xs text-muted-foreground">
      <ShieldAlert className="mt-0.5 size-4 shrink-0" />
      <span>
        AI-generated content can be inaccurate or incomplete. Always review and verify it before
        using it professionally.
      </span>
    </p>
  );
}

export function PrimaryButton({
  loading,
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium transition hover:bg-accent"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export function RegenerateButton({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium transition hover:bg-accent disabled:opacity-50"
    >
      <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
      Regenerate
    </button>
  );
}

/** Editable AI result with copy and regenerate. */
export function EditableResult({
  label,
  value,
  onChange,
  onRegenerate,
  loading,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onRegenerate: () => void;
  loading: boolean;
}) {
  return (
    <Card className="mt-5">
      <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <h2 className="truncate text-sm font-semibold">{label}</h2>
        <div className="flex gap-2">
          <CopyButton text={value} />
          <RegenerateButton onClick={onRegenerate} loading={loading} />
        </div>
      </div>
      <textarea
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={14}
        className="w-full resize-y rounded-xl border bg-background p-3 text-sm leading-relaxed outline-hidden focus:ring-3 focus:ring-ring/40"
      />
      <p className="mt-2 text-xs text-muted-foreground">You can edit this text before copying.</p>
    </Card>
  );
}

export const fieldClass =
  "w-full rounded-xl border bg-background p-3 text-sm outline-hidden transition focus:ring-3 focus:ring-ring/40";
