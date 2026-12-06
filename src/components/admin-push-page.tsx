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
      <div className="space-y-8">
        <PageIntro
          title="推送订阅链接"
          description="选择接收用户，填写链接名称与完整网址。推送后用户立即可见。"
        />

        {state.phase === "loading" ? <LoadingBlock label="正在读取用户列表" /> : null}
        {state.phase === "error" ? <ErrorState message={state.message} onRetry={reload} /> : null}

        {data ? (
          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <section className="border border-line-strong bg-card/85 p-5 shadow-[0_18px_48px_rgb(18_20_19_/_0.06)] sm:p-7">
              <p className="label-mono">Form A / 推送登记</p>
              <h2 className="mt-2 font-display text-xl font-semibold tracking-[-0.01em] text-ink">新建一条推送</h2>
              <p className="mt-2 text-sm leading-relaxed text-archive-green">
                提交后可继续推送下一条，接收用户会被保留。
              </p>
              <div className="mt-6 border-t border-line-strong pt-6">
                <PushForm
                  users={users}
                  onPushed={() => {
                    reload();
                  }}
                />
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="label-mono">Ledger / 最近记录</p>
                  <h2 className="mt-2 font-display text-xl font-semibold tracking-[-0.01em] text-ink">最近推送</h2>
                </div>
                <span className="font-mono text-[0.58rem] text-muted-foreground">
                  共 {data.overview.subscriptionTotal} 条
                </span>
              </div>

              {data.subscriptions.length === 0 ? (
                <div className="border border-dashed border-line-strong bg-card/60 px-5 py-8 text-center">
                  <p className="font-display text-sm font-semibold text-ink">还没有任何推送记录</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">填写左侧表单，向第一个用户推送链接。</p>
                </div>
              ) : (
                <ul className="max-h-[30rem] divide-y divide-line-strong overflow-y-auto border border-line-strong bg-card/85">
                  {data.subscriptions.map((item) => (
                    <li key={item.id} className="px-4 py-4 sm:px-5">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate font-display text-sm font-semibold text-ink">{item.title}</p>
                        <span className="shrink-0 font-mono text-[0.58rem] tracking-[0.1em] text-signal-text">
                          {usernameById.get(item.userId) ?? "未知用户"}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <p className="min-w-0 flex-1 truncate font-mono text-[0.62rem] text-archive-green">
                          {hostnameOf(item.url)}
                        </p>
                        <span className="inline-flex shrink-0 items-center border border-line-strong bg-secondary px-2 py-1 font-mono text-[0.54rem] tracking-[0.12em] uppercase text-muted-foreground">免费</span>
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
