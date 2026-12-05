import { PushForm } from "@/components/push-form";
import { ConsoleShell } from "@/components/console-shell";
import { ADMIN_NAV } from "@/components/admin-users-page";
import { ErrorState, LoadingBlock, PageIntro } from "@/components/ui-kit";
import { listAllSubscriptions } from "@/features/data/subscriptions";
import { loadAdminOverview } from "@/features/data/users";
import { useAsyncData } from "@/features/data/use-async-data";
import { formatDateTime, hostnameOf } from "@/lib/format";
import type { Viewer } from "@/features/access/viewer";

export function AdminPushPage({ viewer }: { viewer: Viewer }) {
  const { state, reload } = useAsyncData(async () => {
    const [overview, subscriptions] = await Promise.all([loadAdminOverview(), listAllSubscriptions()]);
    return { overview, subscriptions };
  }, []);
  const data = state.phase === "ready" ? state.data : null;
  const users = data ? data.overview.users.map((user) => ({ id: user.id, username: user.username })) : [];
  const usernameById = new Map(users.map((user) => [user.id, user.username]));

  return (
    <ConsoleShell viewer={viewer} nav={ADMIN_NAV}>
      <div className="space-y-7">
        <PageIntro
          eyebrow="Push / 订阅下发"
          title="推送订阅链接"
          description="选择接收用户，填写链接名称与完整网址。推送后用户立即可见。"
        />

        {state.phase === "loading" ? <LoadingBlock label="正在读取用户列表" /> : null}
        {state.phase === "error" ? <ErrorState message={state.message} onRetry={reload} /> : null}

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
                        <span className="inline-flex shrink-0 items-center rounded-full border border-border bg-secondary px-2 py-0.5 font-mono text-[0.58rem] tracking-[0.08em] uppercase text-muted-foreground">免费</span>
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
