import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/features/data/types";

export function PageIntro({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2.5">
        {eyebrow ? (
          <p className="label-mono flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 bg-primary" aria-hidden />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-[1.75rem] leading-tight font-semibold tracking-tight text-ink sm:text-[2.1rem]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

type Tone = "solid" | "ghost" | "danger" | "quiet";

const toneClass: Record<Tone, string> = {
  solid: "bg-ink text-background hover:bg-primary active:bg-ink active:translate-y-px",
  ghost: "border border-line-strong bg-transparent text-foreground hover:border-ink hover:bg-secondary active:translate-y-px",
  danger:
    "border border-destructive/40 bg-transparent text-destructive hover:bg-destructive hover:text-destructive-foreground",
  quiet: "text-muted-foreground hover:text-foreground",
};

export function ActionButton({
  tone = "ghost",
  size = "md",
  className,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-sm font-mono tracking-[0.12em] uppercase transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55",
        size === "sm" ? "h-11 px-3 text-[0.66rem] lg:h-8" : "h-11 px-4 text-[0.72rem] lg:h-10",
        toneClass[tone],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function StatCard({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: number | string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-sm border p-4 sm:p-5",
        accent ? "border-ink/20 bg-ink text-background" : "border-border bg-card"
      )}
    >
      <p
        className={cn(
          "label-mono",
          accent ? "text-background/60" : "text-muted-foreground"
        )}
      >
        {label}
      </p>
      <p className="num-display mt-3 text-4xl font-semibold tabular-nums sm:text-[2.75rem]">{value}</p>
      {hint ? (
        <p className={cn("mt-1.5 text-xs", accent ? "text-background/55" : "text-muted-foreground")}>{hint}</p>
      ) : null}
      <span
        aria-hidden
        className={cn(
          "absolute right-3 top-3 h-4 w-4 border-t border-r",
          accent ? "border-background/30" : "border-line-strong"
        )}
      />
    </div>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[0.62rem] tracking-[0.1em] uppercase",
        role === "admin"
          ? "border-primary/40 bg-primary/10 text-primary"
          : "border-border bg-secondary text-muted-foreground"
      )}
    >
      <span className={cn("h-1 w-1 rounded-full", role === "admin" ? "bg-primary" : "bg-muted-foreground")} />
      {role === "admin" ? "管理员" : "用户"}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-sm border border-dashed border-line-strong bg-background/60 p-6 sm:items-center sm:p-10 sm:text-center">
      <span aria-hidden className="font-mono text-xs tracking-[0.3em] text-muted-foreground">
        [ EMPTY ]
      </span>
      <p className="font-display text-base font-semibold text-ink">{title}</p>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-sm border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-destructive">{message}</p>
      {onRetry ? (
        <ActionButton tone="danger" size="sm" onClick={onRetry}>
          重试
        </ActionButton>
      ) : null}
    </div>
  );
}

export function LoadingBlock({ label = "加载中" }: { label?: string }) {
  return (
    <div role="status" className="space-y-2 rounded-sm border border-border bg-card p-4">
      <div className="h-3 w-1/3 animate-pulse rounded-sm bg-secondary" />
      <div className="h-3 w-2/3 animate-pulse rounded-sm bg-secondary" />
      <div className="h-3 w-1/2 animate-pulse rounded-sm bg-secondary" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="label-mono block">
      {children}
    </label>
  );
}

export const inputClass =
  "h-11 w-full rounded-sm border border-line-strong bg-card px-3 text-sm text-foreground transition-colors placeholder:text-muted-foreground/70 hover:border-ink/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-55";
