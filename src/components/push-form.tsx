import { useEffect, useState, type FormEvent } from "react";
import { ActionButton, FieldLabel, inputClass } from "@/components/ui-kit";
import { toUserMessage } from "@/features/data/errors";
import { pushSubscription, SUB_TITLE_MAX } from "@/features/data/subscriptions";
import type { Subscription } from "@/features/data/types";
import { cn } from "@/lib/utils";

export type PushTarget = { id: string; username: string };

export function PushForm({
  users,
  initialUserId,
  onPushed,
  compact = false,
}: {
  users: PushTarget[];
  initialUserId?: string;
  onPushed?: (subscription: Subscription) => void;
  compact?: boolean;
}) {
  const [userId, setUserId] = useState(initialUserId ?? users[0]?.id ?? "");
  const [values, setValues] = useState({ title: "", url: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialUserId) setUserId(initialUserId);
  }, [initialUserId]);

  useEffect(() => {
    if (!userId && users[0]) setUserId(users[0].id);
  }, [users, userId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!userId) {
      setError("请选择接收用户");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const created = await pushSubscription(userId, { ...values, amount: null });
      const target = users.find((user) => user.id === userId)?.username ?? "该用户";
      setNotice(`已推送给 ${target}，用户已可查看链接`);
      setValues({ title: "", url: "" });
      onPushed?.(created);
    } catch (cause) {
      setError(toUserMessage(cause, "推送失败，请稍后重试"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-5", compact && "space-y-4")}>
      <div className="space-y-1.5">
        <FieldLabel htmlFor="push-user">接收用户</FieldLabel>
        <select
          id="push-user"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          className={inputClass}
        >
          {users.length === 0 ? <option value="">暂无可用用户</option> : null}
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.username}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between">
          <FieldLabel htmlFor="push-title">链接名称</FieldLabel>
          <span className="font-mono text-[0.58rem] tabular-nums text-muted-foreground">
            {values.title.length}/{SUB_TITLE_MAX}
          </span>
        </div>
        <input
          id="push-title"
          value={values.title}
          maxLength={SUB_TITLE_MAX}
          onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
          placeholder="例如：团队资料库"
          className={inputClass}
          autoComplete="off"
        />
      </div>

      <div className="space-y-1.5">
        <FieldLabel htmlFor="push-url">订阅链接</FieldLabel>
        <input
          id="push-url"
          value={values.url}
          onChange={(event) => setValues((prev) => ({ ...prev, url: event.target.value }))}
          placeholder="https://example.com/feed"
          className={`${inputClass} font-mono text-[0.8rem]`}
          autoComplete="off"
          inputMode="url"
        />
        <p className="font-mono text-[0.56rem] tracking-[0.1em] text-muted-foreground">
          需以 http:// 或 https:// 开头
        </p>
      </div>

      {error ? (
        <p role="alert" className="border border-destructive/35 bg-destructive/5 px-3 py-2 text-sm leading-relaxed text-destructive">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="border border-signal/35 bg-signal/5 px-3 py-2 text-sm leading-relaxed text-signal-text">
          {notice}
        </p>
      ) : null}

      <div className="flex items-center justify-end pt-1">
        <ActionButton tone="solid" type="submit" disabled={busy || users.length === 0}>
          {busy ? "推送中…" : "推送订阅"}
        </ActionButton>
      </div>
    </form>
  );
}
