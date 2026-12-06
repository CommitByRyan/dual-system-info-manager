import { useState, type ReactNode } from "react";
import { Check, Copy, ExternalLink, Trash2 } from "lucide-react";
import { formatDateTime, hostnameOf } from "@/lib/format";
import type { Subscription } from "@/features/data/types";

function CopyButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      const input = document.createElement("textarea");
      input.value = url;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      } finally {
        document.body.removeChild(input);
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex h-11 items-center gap-1.5 border border-line-strong bg-card px-2.5 font-mono text-[0.62rem] tracking-[0.1em] uppercase transition-colors hover:border-signal-text hover:text-signal-text lg:h-9"
    >
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      {copied ? "已复制" : "复制"}
    </button>
  );
}

function StatusBadge() {
  const tone = "border-border bg-secondary text-muted-foreground";
  const text = "免费";
  return (
    <span className={`inline-flex shrink-0 items-center border px-2 py-1 font-mono text-[0.56rem] tracking-[0.12em] uppercase ${tone}`}>
      {text}
    </span>
  );
}

export function SubscriptionsPanel({
  subscriptions,
  onDelete,

  emptyTitle,
  emptyDescription,
  emptyAction,
}: {
  subscriptions: Subscription[];
  onDelete?: (subscription: Subscription) => void;

  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
}) {
  if (subscriptions.length === 0) {
    return (
      <div className="border border-dashed border-line-strong bg-card/60 px-5 py-8 text-center">
        <p className="font-mono text-[0.62rem] tracking-[0.3em] text-muted-foreground">[ NO LINKS ]</p>
        <p className="mt-2 font-display text-base font-semibold text-ink">{emptyTitle}</p>
        <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {emptyDescription}
        </p>
        {emptyAction ? <div className="mt-4 flex justify-center">{emptyAction}</div> : null}
      </div>
    );
  }

  return (
    <>
      <ul className="divide-y divide-line-strong border border-line-strong bg-card/85">
        {subscriptions.map((item) => {
          return (
            <li key={item.id} className="grid gap-4 px-4 py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:px-6">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="h-2 w-2 bg-signal"
                    aria-hidden
                  />
                  <p className="truncate font-display text-base font-semibold text-ink">{item.title}</p>
                  <StatusBadge />
                </div>
                <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="block truncate font-mono text-[0.7rem] text-archive-green underline decoration-line-strong decoration-dotted underline-offset-4 transition-colors hover:text-signal-text"
                    title={item.url}
                  >
                    {hostnameOf(item.url)}
                    <span className="text-muted-foreground/60"> · {item.url}</span>
                  </a>
                <p className="font-mono text-[0.56rem] tracking-[0.1em] text-muted-foreground">
                  推送于 {formatDateTime(item.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:justify-end">
                <CopyButton url={item.url} />
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex h-11 items-center gap-1.5 bg-ink px-2.5 font-mono text-[0.62rem] tracking-[0.1em] text-background uppercase transition-colors hover:bg-signal lg:h-9"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  打开
                </a>
                {onDelete ? (
                  <button
                    type="button"
                    onClick={() => onDelete(item)}
                    aria-label={`删除订阅 ${item.title}`}
                    className="inline-flex h-11 w-11 items-center justify-center border border-transparent text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive lg:h-9 lg:w-9"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
