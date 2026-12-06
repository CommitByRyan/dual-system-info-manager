import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, Send } from "lucide-react";
import { ConsoleShell } from "@/components/console-shell";
import { EntryCard } from "@/components/entry-card";
import { EntryDialog } from "@/components/entry-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { SubscriptionsPanel } from "@/components/subscriptions-panel";
import { PushSubscriptionDialog } from "@/components/push-subscription-dialog";
import { ADMIN_NAV } from "@/components/admin-users-page";
import { ActionButton, ErrorState, LoadingBlock, PageIntro, RoleBadge, StatCard } from "@/components/ui-kit";
import { deleteEntry, listEntriesByUser, updateEntry } from "@/features/data/entries";
import { deleteSubscription, listSubscriptionsByUser } from "@/features/data/subscriptions";
import { loadUserAccount } from "@/features/data/users";
import { useAsyncData } from "@/features/data/use-async-data";
import { formatDateTime } from "@/lib/format";
import type { InfoEntry, Subscription } from "@/features/data/types";
import type { Viewer } from "@/features/access/viewer";
import { AccountDialogs } from "@/components/account-dialogs";

type Detail = {
  account: Awaited<ReturnType<typeof loadUserAccount>>;
  entries: InfoEntry[];
  subscriptions: Subscription[];
};

export function AdminUserDetail({ viewer, userId }: { viewer: Viewer; userId: string }) {
  const { state, reload } = useAsyncData<Detail>(async () => {
    const account = await loadUserAccount(userId);
    if (!account) return { account: null, entries: [], subscriptions: [] };
    const [entries, subscriptions] = await Promise.all([
      listEntriesByUser(userId),
      listSubscriptionsByUser(userId),
    ]);
    return { account, entries, subscriptions };
  }, [userId]);

  const [editing, setEditing] = useState<InfoEntry | null>(null);
  const [pendingEntry, setPendingEntry] = useState<InfoEntry | null>(null);
  const [pendingSub, setPendingSub] = useState<Subscription | null>(null);
  const [pushOpen, setPushOpen] = useState(false);
  const [accountDialog, setAccountDialog] = useState<"rename" | "password" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const detail = state.phase === "ready" ? state.data : null;
  const account = detail?.account ?? null;

  async function handleEntrySave(values: { title: string; content: string }) {
    if (!editing) return;
    await updateEntry(editing.id, values);
    setEditing(null);
    setNotice("信息已更新");
    reload();
  }

  return (
    <ConsoleShell viewer={viewer} nav={ADMIN_NAV}>
      <div className="space-y-8">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 font-mono text-[0.6rem] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:text-signal-text"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
          返回用户总览
        </Link>

        {state.phase === "loading" ? <LoadingBlock label="正在读取用户资料" /> : null}
        {state.phase === "error" ? <ErrorState message={state.message} onRetry={reload} /> : null}
        {detail && !account ? (
          <div className="border border-line-strong bg-card/85 p-8 text-center">
            <p className="label-mono">404 / 用户不存在</p>
            <p className="mt-3 font-display text-xl font-semibold text-ink">该用户已不存在</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              账号可能已被移除，请返回总览查看最新的用户列表。
            </p>
            <div className="mt-5 flex justify-center">
              <Link
                to="/admin"
                className="inline-flex h-11 items-center bg-ink px-4 font-mono text-[0.66rem] tracking-[0.12em] text-background uppercase hover:bg-signal"
              >
                返回用户总览
              </Link>
            </div>
          </div>
        ) : null}

        {account && detail ? (
          <>
            <PageIntro
              eyebrow="User profile / 用户详情"
              title={account.username}
              description={`创建于 ${formatDateTime(account.createdAt)}，可代用户修改信息、管理订阅与重置密码。`}
              actions={
                <>
                  <ActionButton onClick={() => setAccountDialog("rename")}>修改用户名</ActionButton>
                  <ActionButton onClick={() => setAccountDialog("password")}>重置密码</ActionButton>
                  <ActionButton tone="solid" onClick={() => setPushOpen(true)}>
                    <Send className="h-3.5 w-3.5" aria-hidden />
                    推送订阅
                  </ActionButton>
                </>
              }
            />

            <div className="flex flex-wrap items-center gap-3">
              <RoleBadge role={account.role} />
              <span className="font-mono text-[0.6rem] tracking-[0.08em] text-muted-foreground">
                ID {account.id.slice(0, 8)}
              </span>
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

            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard index="A" label="信息条目" value={detail.entries.length} hint="可代改与删除" accent />
              <StatCard index="B" label="订阅链接" value={detail.subscriptions.length} hint="可删除或补充" />
            </div>

            <section className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="label-mono">Section A / 信息</p>
                  <h2 className="mt-2 font-display text-xl font-semibold tracking-[-0.01em] text-ink">该用户的信息</h2>
                </div>
                <span className="font-mono text-[0.58rem] text-muted-foreground">{detail.entries.length} 条</span>
              </div>
              {detail.entries.length === 0 ? (
                <div className="border border-dashed border-line-strong bg-card/60 px-5 py-6 text-center text-sm text-archive-green">
                  该用户还没有提交任何信息。
                </div>
              ) : (
                <div className="border border-line-strong bg-card/60">
                  {detail.entries.map((entry, index) => (
                    <EntryCard
                      key={entry.id}
                      entry={entry}
                      index={index}
                      onEdit={setEditing}
                      onDelete={setPendingEntry}
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="label-mono">Section B / 订阅</p>
                  <h2 className="mt-2 font-display text-xl font-semibold tracking-[-0.01em] text-ink">该用户的订阅</h2>
                </div>
                <span className="font-mono text-[0.58rem] text-muted-foreground">
                  {detail.subscriptions.length} 条
                </span>
              </div>
              <SubscriptionsPanel
                subscriptions={detail.subscriptions}
                onDelete={setPendingSub}
                emptyTitle="还没有推送订阅"
                emptyDescription="为该用户推送一条链接后，对方的「我的订阅」会立即出现。"
                emptyAction={
                  <ActionButton size="sm" onClick={() => setPushOpen(true)}>
                    立即推送
                  </ActionButton>
                }
              />
            </section>
          </>
        ) : null}
      </div>

      <EntryDialog open={editing !== null} entry={editing} onClose={() => setEditing(null)} onSubmit={handleEntrySave} />

      <PushSubscriptionDialog
        open={pushOpen}
        users={account ? [{ id: account.id, username: account.username }] : []}
        initialUserId={account?.id}
        onClose={() => setPushOpen(false)}
        onPushed={() => {
          setNotice("订阅已推送");
          reload();
        }}
      />

      <AccountDialogs
        mode={accountDialog}
        userId={userId}
        currentUsername={account?.username ?? ""}
        onClose={() => setAccountDialog(null)}
        onDone={(message) => {
          setAccountDialog(null);
          setNotice(message);
          reload();
        }}
      />

      <ConfirmDialog
        open={pendingEntry !== null}
        title="删除该用户的信息？"
        description={pendingEntry ? `「${pendingEntry.title}」将被永久删除，用户端刷新后即不再显示。` : ""}
        onCancel={() => setPendingEntry(null)}
        onConfirm={async () => {
          if (!pendingEntry) return;
          await deleteEntry(pendingEntry.id);
          setPendingEntry(null);
          setNotice("信息已删除");
          reload();
        }}
      />

      <ConfirmDialog
        open={pendingSub !== null}
        title="删除该订阅链接？"
        description={pendingSub ? `「${pendingSub.title}」删除后，该用户将无法在工作台看到此链接。` : ""}
        onCancel={() => setPendingSub(null)}
        onConfirm={async () => {
          if (!pendingSub) return;
          await deleteSubscription(pendingSub.id);
          setPendingSub(null);
          setNotice("订阅已删除");
          reload();
        }}
      />
    </ConsoleShell>
  );
}
