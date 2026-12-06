import { useEffect, useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ActionButton, FieldLabel, inputClass } from "@/components/ui-kit";
import { ENTRY_CONTENT_MAX, ENTRY_TITLE_MAX } from "@/features/data/entries";
import { toUserMessage } from "@/features/data/errors";
import type { EntryInput, InfoEntry } from "@/features/data/types";

export function EntryDialog({
  open,
  entry,
  onClose,
  onSubmit,
}: {
  open: boolean;
  entry: InfoEntry | null;
  onClose: () => void;
  onSubmit: (values: EntryInput) => Promise<void>;
}) {
  const [values, setValues] = useState<EntryInput>({ title: "", content: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setValues({ title: entry?.title ?? "", content: entry?.content ?? "" });
    setError(null);
    setBusy(false);
  }, [open, entry]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await onSubmit(values);
    } catch (cause) {
      setError(toUserMessage(cause, "保存失败，请稍后重试"));
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (!next && !busy ? onClose() : undefined)}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto border border-line-strong bg-card p-0 shadow-[0_30px_80px_rgb(18_20_19_/_0.28)]">
        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
          <DialogHeader className="space-y-1.5 text-left">
            <p className="label-mono">{entry ? "EDIT / 修改" : "NEW / 新建"}</p>
            <DialogTitle className="font-display text-xl font-semibold text-ink">
              {entry ? "修改这条信息" : "记录一条新信息"}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-archive-green">
              标题用于快速识别，内容支持多行；保存后更新时间会自动记录。
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between">
                <FieldLabel htmlFor="entry-title">信息标题</FieldLabel>
                <span className="font-mono text-[0.62rem] text-muted-foreground">
                  {values.title.length}/{ENTRY_TITLE_MAX}
                </span>
              </div>
              <input
                id="entry-title"
                value={values.title}
                maxLength={ENTRY_TITLE_MAX}
                onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="例如：本周客户回访记录"
                className={inputClass}
                autoComplete="off"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between">
                <FieldLabel htmlFor="entry-content">信息内容</FieldLabel>
                <span className="font-mono text-[0.62rem] text-muted-foreground">
                  {values.content.length}/{ENTRY_CONTENT_MAX}
                </span>
              </div>
              <textarea
                id="entry-content"
                value={values.content}
                maxLength={ENTRY_CONTENT_MAX}
                onChange={(event) => setValues((prev) => ({ ...prev, content: event.target.value }))}
                placeholder="把需要长期保留的细节写在这里…"
                rows={7}
                className={`${inputClass} h-auto py-2.5 leading-relaxed`}
              />
            </div>
          </div>

          {error ? (
            <p role="alert" className="border-l-2 border-destructive pl-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <ActionButton tone="quiet" onClick={onClose} disabled={busy}>
              取消
            </ActionButton>
            <ActionButton tone="solid" type="submit" disabled={busy} onClick={() => undefined}>
              {busy ? "保存中…" : entry ? "保存修改" : "创建信息"}
            </ActionButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
