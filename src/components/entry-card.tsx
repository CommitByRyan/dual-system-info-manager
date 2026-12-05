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
    <article className="group relative border-b border-border bg-card px-4 py-4 transition-colors last:border-b-0 hover:bg-secondary/40 sm:px-5">
      <span
        aria-hidden
        className="absolute top-0 left-0 h-full w-[2px] scale-y-0 bg-primary transition-transform duration-300 group-hover:scale-y-100"
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[0.62rem] tracking-[0.16em] text-muted-foreground">
              {padIndex(index + 1)}
            </span>
            <h3 className="truncate font-display text-base font-semibold text-ink">{entry.title}</h3>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {truncate(entry.content, 180)}
          </p>
          <p className="mt-2.5 font-mono text-[0.62rem] tracking-[0.08em] text-muted-foreground/80">
            更新于 {formatDateTime(entry.updatedAt)}
          </p>
        </div>
        {onEdit || onDelete ? (
          <div className="flex shrink-0 items-center gap-1">
            {onEdit ? (
              <button
                type="button"
                onClick={() => onEdit(entry)}
                className="inline-flex h-11 items-center gap-1.5 rounded-sm border border-transparent px-2.5 font-mono text-[0.64rem] tracking-[0.1em] text-ink-soft uppercase transition-colors hover:border-line-strong hover:text-primary lg:h-8"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden />
                编辑
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(entry)}
                className="inline-flex h-11 items-center gap-1.5 rounded-sm border border-transparent px-2.5 font-mono text-[0.64rem] tracking-[0.1em] text-muted-foreground uppercase transition-colors hover:border-destructive/40 hover:text-destructive lg:h-8"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                删除
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}