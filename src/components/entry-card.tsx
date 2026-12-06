import { Pencil, Trash2 } from "lucide-react";
import { formatDateTime, padIndex, truncate } from "@/lib/format";
import type { InfoEntry } from "@/features/data/types";

export function EntryCard({
  entry,
  index,
  onEdit,
  onDelete,
}: {
  entry: InfoEntry;
  index: number;
  onEdit?: (entry: InfoEntry) => void;
  onDelete?: (entry: InfoEntry) => void;
}) {
  return (
    <article className="group relative grid gap-4 border-b border-line-strong bg-card/85 px-4 py-5 transition-colors last:border-b-0 hover:bg-card sm:grid-cols-[4rem_1fr_auto] sm:px-6">
      <div className="flex items-start justify-between gap-3 sm:block">
        <span className="font-mono text-[0.62rem] tracking-[0.18em] text-muted-foreground">
          {padIndex(index + 1)}
        </span>
        <span aria-hidden className="font-mono text-[0.54rem] tracking-[0.12em] text-muted-foreground sm:mt-2 sm:block">
          ENTRY
        </span>
      </div>
      <div className="min-w-0 space-y-2">
        <h3 className="truncate font-display text-lg leading-tight font-semibold tracking-[-0.01em] text-ink">
          {entry.title}
        </h3>
        <p className="max-w-3xl text-sm leading-relaxed whitespace-pre-line text-archive-green">
          {truncate(entry.content, 180)}
        </p>
        <p className="font-mono text-[0.58rem] tracking-[0.1em] text-muted-foreground">
          更新于 {formatDateTime(entry.updatedAt)}
        </p>
      </div>
      <div className="flex items-center gap-1 sm:justify-end">
        {onEdit ? (
          <button
            type="button"
            onClick={() => onEdit(entry)}
            className="inline-flex h-11 items-center gap-1.5 border border-transparent px-2.5 font-mono text-[0.62rem] tracking-[0.1em] text-ink-soft uppercase transition-colors hover:border-line-strong hover:text-signal-text lg:h-9"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden />
            编辑
          </button>
        ) : null}
        {onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(entry)}
            className="inline-flex h-11 items-center gap-1.5 border border-transparent px-2.5 font-mono text-[0.62rem] tracking-[0.1em] text-muted-foreground uppercase transition-colors hover:border-destructive/40 hover:text-destructive lg:h-9"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
            删除
          </button>
        ) : null}
        </div>
    </article>
  );
}
