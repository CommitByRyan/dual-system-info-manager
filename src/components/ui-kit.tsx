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
    <header className="relative flex flex-col gap-6 border-b border-line-strong pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl space-y-3">
        <h1 className="font-display text-[2rem] leading-[1.08] font-semibold tracking-[-0.02em] text-ink sm:text-[2.6rem]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-archive-green">{description}</p>
        ) : null}
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 border border-border bg-card px-2 py-1 font-mono text-[0.58rem] tracking-[0.14em] text-muted-foreground uppercase">
            <span className="inline-block h-1.5 w-1.5 bg-signal" aria-hidden />
            {eyebrow}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

type Tone = "solid" | "ghost" | "danger" | "quiet";

const toneClass: Record<Tone, string> = {
  solid:
    "border border-ink bg-ink text-background shadow-[0_10px_24px_rgb(18_20_19_/_0.14)] hover:border-signal hover:bg-signal hover:text-ink hover:shadow-[0_14px_30px_rgb(194_101_58_/_0.2)] active:translate-y-px",
  ghost:
    "border border-line-strong bg-card/70 text-foreground hover:border-ink hover:bg-background active:translate-y-px",
  danger:
    "border border-destructive/40 bg-destructive/5 text-destructive hover:bg-destructive hover:text-destructive-foreground",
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
        "inline-flex items-center justify-center gap-2 font-mono tracking-[0.14em] uppercase transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
        size === "sm" ? "h-11 px-3 text-[0.64rem] lg:h-9" : "h-11 px-4 text-[0.7rem] lg:h-11",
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
  index,
}: {
  label: string;
  value: number | string;
  hint?: string;
  accent?: boolean;
  index?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden border p-5 sm:p-6",
        accent ? "border-ink bg-ink text-background" : "border-line-strong bg-card/85"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={cn("label-mono", accent ? "text-background/65" : "text-muted-foreground")}>
          {label}
        </p>
        {index ? (
          <span className={cn("font-mono text-[0.58rem]", accent ? "text-background/50" : "text-muted-foreground/70")}>
            {index}
          </span>
        ) : null}
      </div>
      <p className="num-display mt-5 text-[2.6rem] leading-none font-semibold tabular-nums sm:text-[3.4rem]">{value}</p>
      {hint ? (
        <p className={cn("mt-3 text-xs", accent ? "text-background/60" : "text-archive-green")}>{hint}</p>
      ) : null}
      <span
        aria-hidden
        className={cn(
          "absolute right-0 bottom-0 h-5 w-5 border-t border-l",
          accent ? "border-background/25" : "border-line-strong/60"
        )}
      />
    </div>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[0.58rem] tracking-[0.12em] uppercase",
        role === "admin"
          ? "border-signal/45 bg-signal/10 text-signal-text"
          : "border-line-strong bg-secondary text-archive-green"
      )}
    >
      <span className={cn("h-1.5 w-1.5", role === "admin" ? "bg-signal-text" : "bg-archive-green")} />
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
    <div className="flex flex-col items-start gap-4 border border-dashed border-line-strong bg-card/60 p-6 sm:items-center sm:p-10 sm:text-center">
      <div className="flex w-full items-center justify-between border-b border-border pb-3 sm:w-auto">
        <span aria-hidden className="font-mono text-[0.62rem] tracking-[0.28em] text-muted-foreground">
          [ EMPTY ]
        </span>
        <span aria-hidden className="font-mono text-[0.62rem] text-muted-foreground">NIL</span>
      </div>
      <div className="space-y-2">
        <p className="font-display text-lg font-semibold text-ink">{title}</p>
        <p className="max-w-sm text-sm leading-relaxed text-archive-green">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 border border-destructive/35 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm leading-relaxed text-destructive">{message}</p>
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
    <div role="status" className="space-y-2 border border-line-strong bg-card/85 p-4">
      <div className="h-3 w-1/3 animate-pulse bg-secondary" />
      <div className="h-3 w-2/3 animate-pulse bg-secondary" />
      <div className="h-3 w-1/2 animate-pulse bg-secondary" />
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
  "h-11 w-full border border-line-strong bg-card px-3 text-sm text-foreground transition-all placeholder:text-muted-foreground/65 hover:border-ink focus:border-signal focus:bg-background focus:outline-none focus:shadow-[0_8px_24px_rgb(18_20_19_/_0.08)] disabled:cursor-not-allowed disabled:opacity-55";
