import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { ConsoleShell } from "@/components/console-shell";
import { EntryCard } from "@/components/entry-card";
import { EntryDialog } from "@/components/entry-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { SubscriptionsPanel } from "@/components/subscriptions-panel";
import { ActionButton, EmptyState, ErrorState, LoadingBlock, PageIntro, StatCard } from "@/components/ui-kit";
import {
  createEntry,
  deleteEntry,
  listEntriesByUser,
  updateEntry,
} from "@/features/data/entries";
import { listSubscriptionsByUser } from "@/features/data/subscriptions";
import { useAsyncData } from "@/features/data/use-async-data";
import type { EntryInput, InfoEntry } from "@/features/data/types";
import type { Viewer } from "@/features/access/viewer";

const USER_NAV = [{ to: "/me", label: "我的工作台", hint: "WORKSPACE" }];

export function UserWorkspace({ viewer }: { viewer: Viewer }) {
  const { state, reload } = useAsyncData(
    () => Promise.all([listEntriesByUser(viewer.id), listSubscriptionsByUser(viewer.id)]),
    [viewer.id]
  );

  const entries = state.phase === "ready" ? state.data[0] : [];
  const subscriptions = state.phase === "ready" ? state.data[1] : [];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<InfoEntry | null>(null);
  const [pendingDelete, setPendingDelete] = useState<InfoEntry | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 6) return "夜深了";
    if (hour < 11) return "早上好";
    if (hour < 14) return "中午好";
    if (hour < 18) return "下午好";
    return "晚上好";
  }, []);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(entry: InfoEntry) {
    setEditing(entry);
    setDialogOpen(true);
  }

  async function handleSubmit(values: EntryInput) {
    if (editing) {
      await updateEntry(editing.id, values);
      setNotice("信息已更新");
    } else {
      await createEntry(viewer.id, values);
      setNotice("信息已创建");
    }
    setDialogOpen(false);
    setEditing(null);
    reload();
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    await deleteEntry(pendingDelete.id);
    setPendingDelete(null);
    setNotice("信息已删除");
    reload();
  }

  return (
    <ConsoleShell viewer={viewer} nav={USER_NAV}>
      <div className="space-y-7">
        <PageIntro
          eyebrow={`${greeting} / ${viewer.username}`}
          title="我的工作台"
          description="维护你名下的信息条目，并在订阅区接收管理员推送的链接。所有内容自动保存到云端。"
          actions={
            <ActionButton tone="solid" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" aria-hidden />
              新建信息
            </ActionButton>
          }
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <StatCard label="我的信息" value={entries.length} hint="按更新时间倒序" accent />
          <StatCard label="我的订阅" value={subscriptions.length} hint="管理员推送的链接" />
        </div>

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

        <section className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="label-mono">Section 01</p>
              <h2 className="mt-1 font-display text-xl font-semibold text-ink">我的信息</h2>
            </div>
            <span className="font-mono text-[0.62rem] tracking-[0.1em] text-muted-foreground">
              {entries.length} 条记录
            </span>
          </div>

          {state.phase === "loading" ? <LoadingBlock /> : null}
          {state.phase === "error" ? <ErrorState message={state.message} onRetry={reload} /> : null}
          {state.phase === "ready" ? (
            entries.length === 0 ? (
              <EmptyState
                title="还没有任何信息"
                description="记录第一条信息，它会被保存到你的账号下，换设备登录后依然可见。"
                action={
                  <ActionButton tone="solid" size="sm" onClick={openCreate}>
                    写第一条信息
                  </ActionButton>
                }
              />
            ) : (
              <div className="overflow-hidden rounded-sm border border-border">
                {entries.map((entry, index) => (
                  <EntryCard
                    key={entry.id}
                    entry={entry}
                    index={index}
                    onEdit={openEdit}
                    onDelete={(item) => setPendingDelete(item)}
                  />
                ))}
              </div>
            )
          ) : null}
        </section>

        <section className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="label-mono">Section 02</p>
              <h2 className="mt-1 font-display text-xl font-semibold text-ink">我的订阅</h2>
            </div>
            <span className="font-mono text-[0.62rem] tracking-[0.1em] text-muted-foreground">
              {subscriptions.length} 条链接
            </span>
          </div>

          {state.phase === "loading" ? <LoadingBlock /> : null}
          {state.phase === "error" ? <ErrorState message={state.message} onRetry={reload} /> : null}
          {state.phase === "ready" ? (
            <SubscriptionsPanel
              subscriptions={subscriptions}
              viewerId={viewer.id}
              onPaidChange={reload}
              emptyTitle="还没有收到订阅"
              emptyDescription="订阅链接由管理员推送。收到后会出现在这里，可直接复制或打开。"
            />
          ) : null}
        </section>
      </div>

      <EntryDialog
        open={dialogOpen}
        entry={editing}
        onClose={() => {
          setDialogOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="删除这条信息？"
        description={pendingDelete ? `「${pendingDelete.title}」删除后无法恢复，请确认。` : ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleDelete}
      />
    </ConsoleShell>
  );
}