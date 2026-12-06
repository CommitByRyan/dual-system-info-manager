import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Plus, Search, Send } from "lucide-react";
import { ConsoleShell } from "@/components/console-shell";
import { CreateUserDialog } from "@/components/create-user-dialog";
import { PushSubscriptionDialog } from "@/components/push-subscription-dialog";
import { ActionButton, EmptyState, ErrorState, LoadingBlock, PageIntro, RoleBadge, StatCard, inputClass } from "@/components/ui-kit";
import { loadAdminOverview } from "@/features/data/users";
import { useAsyncData } from "@/features/data/use-async-data";
import { formatDate } from "@/lib/format";
import type { Viewer } from "@/features/access/viewer";

export const ADMIN_NAV = [
  { to: "/admin", label: "用户总览", hint: "USERS" },
  { to: "/admin/push", label: "推送订阅", hint: "PUSH" },
];

export function AdminUsersPage({ viewer }: { viewer: Viewer }) {
  const navigate = useNavigate();
  const { state, reload } = useAsyncData(loadAdminOverview, []);
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [pushOpen, setPushOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const data = state.phase === "ready" ? state.data : null;
  const filtered = useMemo(() => {
    if (!data) return [];
    const keyword = query.trim().toLowerCase();
    if (!keyword) return data.users;
    return data.users.filter((user) => user.username.toLowerCase().includes(keyword));
  }, [data, query]);

  return (
    <ConsoleShell viewer={viewer} nav={ADMIN_NAV}>
      <div className="space-y-8">
        <PageIntro
          title="用户总览"
          description="查看全部账号的信息与订阅状态，创建新用户，或进入用户详情代改内容与推送订阅。"
          actions={
            <>
              <ActionButton tone="ghost" onClick={() => setPushOpen(true)}>
                <Send className="h-3.5 w-3.5" aria-hidden />
                推送订阅
              </ActionButton>
              <ActionButton tone="solid" onClick={() => setCreateOpen(true)}>
                <Plus className="h-3.5 w-3.5" aria-hidden />
                新建用户
              </ActionButton>
            </>
          }
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard index="A" label="用户总数" value={data ? data.users.length : "—"} hint="含管理员账号" accent />
          <StatCard index="B" label="信息条目" value={data ? data.entryTotal : "—"} hint="全部用户提交" />
          <StatCard index="C" label="订阅推送" value={data ? data.subscriptionTotal : "—"} hint="已下发链接" />
        </div>

        {notice ? (
          <div role="status" className="flex items-center justify-between border border-signal/35 bg-signal/5 px-4 py-3">
            <span className="font-mono text-[0.64rem] tracking-[0.08em] text-signal-text">{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="font-mono text-[0.58rem] tracking-[0.12em] text-muted-foreground uppercase hover:text-foreground"
            >
              关闭
            </button>
          </div>
        ) : null}

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="label-mono">Ledger / 用户名录</p>
              <h2 className="mt-2 font-display text-xl font-semibold tracking-[-0.01em] text-ink">用户列表</h2>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="按用户名搜索"
                aria-label="按用户名搜索"
                className={`${inputClass} pl-9 font-mono text-[0.78rem]`}
              />
            </div>
          </div>

          {state.phase === "loading" ? <LoadingBlock /> : null}
          {state.phase === "error" ? <ErrorState message={state.message} onRetry={reload} /> : null}

          {state.phase === "ready" ? (
            filtered.length === 0 ? (
              <EmptyState
                title={data && data.users.length === 0 ? "还没有任何用户" : "没有找到匹配的用户"}
                description={
                  data && data.users.length === 0
                    ? "先创建一个用户账号，把初始密码交给对方即可开始使用。"
                    : "换一个关键词试试，或清除搜索条件查看全部用户。"
                }
                action={
                  data && data.users.length === 0 ? (
                    <ActionButton tone="solid" size="sm" onClick={() => setCreateOpen(true)}>
                      创建第一个用户
                    </ActionButton>
                  ) : (
                    <ActionButton size="sm" onClick={() => setQuery("")}>
                      清除筛选
                    </ActionButton>
                  )
                }
              />
            ) : (
              <>
                <div className="hidden border border-line-strong bg-card/60 md:block">
                  <table className="w-full text-left">
                    <thead className="border-b border-line-strong bg-secondary/50">
                      <tr className="font-mono text-[0.56rem] tracking-[0.16em] text-muted-foreground uppercase">
                        <th className="px-5 py-3 font-medium">用户名</th>
                        <th className="px-5 py-3 font-medium">角色</th>
                        <th className="px-5 py-3 text-right font-medium">信息</th>
                        <th className="px-5 py-3 text-right font-medium">订阅</th>
                        <th className="px-5 py-3 font-medium">创建时间</th>
                        <th className="px-5 py-3 text-right font-medium">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card/85">
                      {filtered.map((user) => (
                        <tr key={user.id} className="transition-colors hover:bg-secondary/40">
                          <td className="px-5 py-4 font-display text-sm font-semibold text-ink">{user.username}</td>
                          <td className="px-5 py-4">
                            <RoleBadge role={user.role} />
                          </td>
                          <td className="px-5 py-4 text-right font-mono text-sm tabular-nums text-foreground">
                            {user.entryCount}
                          </td>
                          <td className="px-5 py-4 text-right font-mono text-sm tabular-nums text-foreground">
                            {user.subscriptionCount}
                          </td>
                          <td className="px-5 py-4 font-mono text-[0.66rem] text-muted-foreground">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <Link
                              to="/admin/users/$userId"
                              params={{ userId: user.id }}
                              className="font-mono text-[0.62rem] tracking-[0.1em] text-ink-soft uppercase underline decoration-line-strong underline-offset-4 transition-colors hover:text-signal-text"
                            >
                              查看详情
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="space-y-2 md:hidden">
                  {filtered.map((user) => (
                    <li key={user.id} className="border border-line-strong bg-card/85 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-sm font-semibold text-ink">{user.username}</p>
                          <p className="mt-1 font-mono text-[0.62rem] text-muted-foreground">
                            信息 {user.entryCount} · 订阅 {user.subscriptionCount}
                          </p>
                        </div>
                        <RoleBadge role={user.role} />
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="font-mono text-[0.62rem] text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate({ to: "/admin/users/$userId", params: { userId: user.id } })}
                          className="font-mono text-[0.62rem] tracking-[0.1em] text-ink-soft uppercase"
                        >
                          查看详情 →
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )
          ) : null}
        </section>
      </div>

      <CreateUserDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(username) => {
          setCreateOpen(false);
          setNotice(`已创建用户 ${username}，请告知其初始密码`);
          reload();
        }}
      />

      <PushSubscriptionDialog
        open={pushOpen}
        users={data ? data.users.map((user) => ({ id: user.id, username: user.username })) : []}
        onClose={() => setPushOpen(false)}
        onPushed={(subscription) => {
          const target = data?.users.find((user) => user.id === subscription.userId)?.username;
          setNotice(target ? `已向 ${target} 推送「${subscription.title}」` : "订阅已推送");
          reload();
        }}
      />
    </ConsoleShell>
  );
}
