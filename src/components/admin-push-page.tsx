import { useState } from "react";
import { PushForm } from "@/components/push-form";
import { ConsoleShell } from "@/components/console-shell";
import { ADMIN_NAV } from "@/components/admin-users-page";
import { ErrorState, LoadingBlock, PageIntro } from "@/components/ui-kit";
import { listAllSubscriptions, markSubscriptionPaid } from "@/features/data/subscriptions";
import { loadAdminOverview } from "@/features/data/users";
import { useAsyncData } from "@/features/data/use-async-data";
import { toUserMessage } from "@/features/data/errors";
import { formatAmount, formatDateTime, hostnameOf } from "@/lib/format";
import type { Subscription } from "@/features/data/types";
import type { Viewer } from "@/features/access/viewer";

function PaymentBadge({ item }: { item: Subscription }) {
  const tone =
    item.paymentStatus === "paid"
      ? "border-primary/40 bg-primary/10 text-primary"
      : item.paymentStatus === "pending"
        ? "border-amber-400/50 bg-amber-400/10 text-amber-700"
        : "border-border bg-secondary text-muted-foreground";
  const text =
    item.paymentStatus === "paid"
      ? `${formatAmount(item.amount)} 已收款`
      : item.paymentStatus === "pending"
        ? `${formatAmount(item.amount)} 待支付`
        : "免费";
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[0.58rem] tracking-[0.08em] uppercase ${tone}`}
    >
      {text}
    </span>
  );
}

export function AdminPushPage({ viewer }: { viewer: Viewer }) {
  const { state, reload } = useAsyncData(async () => {
    const [overview, subscriptions] = await Promise.all([loadAdminOverview(), listAllSubscriptions()]);
    return { overview, subscriptions };
  }, []);
  const [markBusy, setMarkBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const data = state.phase === "ready" ? state.data : null;
  const users = data ? data.overview.users.map((user) => ({ id: user.id, username: user.username })) : [];
  const usernameById = new Map(users.map((user) => [user.id, user.username]));

  async function handleMarkPaid(id: string) {
    if (markBusy) return;
    setMarkBusy(id);
    setNotice(null);
    try {
      await markSubscriptionPaid(id);
      setNotice("已标记为收款成功，用户端链接即刻解锁");
      reload();
    } catch (cause) {
      setNotice(toUserMessage(cause, "标记失败，请重试"));
    } finally {
      setMarkBusy(null);
    }
  }

  return (
    <ConsoleShell viewer={viewer} nav={ADMIN_NAV}>
      <div className="space-y-7">
        <PageIntro
          eyebrow="Push / 订阅下发"
          title="推送订阅链接"
          description="选择接收用户，填写链接名称、地址与金额。填了金额的订阅需用户扫码支付成功后才可见；金额留空则免费直发。"
        />

        {state.phase === "loading" ? <LoadingBlock label="正在读取用户列表" /> : null}
        {state.phase === "error" ? <ErrorState message={state.message} onRetry={reload} /> : null}

        {notice ? (
          <div role="status" className="flex items-center justify-between border-l-2 border-primary bg-primary/5 px-3 py-2">
            <span className="font-mono text-[0.68rem] tracking-[0.08em] text-primary">{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="font-mono text-[0.62rem] tracking-[0.12em] text-muted-foreground uppercase hover:text-foreground"
            >
              关闭
            </button>
          </div>
        ) : null}

        {data ? (
          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <section className="rounded-sm border border-line-strong bg-card p-5 sm:p-6">
              <p className="label-mono">Form 01</p>
              <h2 className="mt-1.5 font-display text-lg font-semibold text-ink">新建一条推送</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                提交后可继续推送下一条，接收用户会被保留。
              </p>
              <div className="mt-5 border-t border-border pt-5">
                <PushForm
                  users={users}
                  onPushed={() => {
                    reload();
                  }}
                />
              </div>
            </section>

            <section className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-sm border border-line-strong bg-card px-4 py-3">
                  <p className="label-mono">已收款总额</p>
                  <p className="num-display mt-1.5 text-2xl font-semibold tabular-nums text-primary">
                    {formatAmount(data.overview.paidTotal)}
                  </p>
                </div>
                <div className="rounded-sm border border-line-strong bg-card px-4 py-3">
                  <p className="label-mono">待收款总额</p>
                  <p className="num-display mt-1.5 text-2xl font-semibold tabular-nums text-amber-600">
                    {formatAmount(data.overview.pendingTotal)}
                  </p>
                </div>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="label-mono">Recent</p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-ink">最近推送</h2>
                </div>
                <span className="font-mono text-[0.62rem] text-muted-foreground">
                  共 {data.overview.subscriptionTotal} 条
                </span>
              </div>

              {data.subscriptions.length === 0 ? (
                <div className="rounded-sm border border-dashed border-line-strong px-5 py-8 text-center">
                  <p className="font-display text-sm font-semibold text-ink">还没有任何推送记录</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">填写左侧表单，向第一个用户推送链接。</p>
                </div>
              ) : (
                <ul className="max-h-[30rem] divide-y divide-border overflow-y-auto rounded-sm border border-border bg-card">
                  {data.subscriptions.map((item) => (
                    <li key={item.id} className="px-4 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate font-display text-sm font-medium text-ink">{item.title}</p>
                        <span className="shrink-0 font-mono text-[0.62rem] tracking-[0.08em] text-primary">
                          {usernameById.get(item.userId) ?? "未知用户"}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <p className="min-w-0 flex-1 truncate font-mono text-[0.66rem] text-muted-foreground">
                          {hostnameOf(item.url)}
                        </p>
                        <PaymentBadge item={item} />
                      </div>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <p className="font-mono text-[0.58rem] tracking-[0.08em] text-muted-foreground/70">
                          {formatDateTime(item.createdAt)}
                          {item.paymentStatus === "paid" && item.paidAt
                            ? ` · 收款于 ${formatDateTime(item.paidAt)}`
                            : ""}
                        </p>
                        {item.paymentStatus === "pending" ? (
                          <button
                            type="button"
                            disabled={markBusy === item.id}
                            onClick={() => handleMarkPaid(item.id)}
                            className="inline-flex h-8 shrink-0 items-center rounded-sm border border-line-strong px-2.5 font-mono text-[0.6rem] tracking-[0.1em] text-ink uppercase transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                          >
                            {markBusy === item.id ? "标记中…" : "标记已收款"}
                          </button>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        ) : null}
      </div>
    </ConsoleShell>
  );
}
