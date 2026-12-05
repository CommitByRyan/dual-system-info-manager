import { createFileRoute, Navigate } from "@tanstack/react-router";
import { createAuthActions, useAuth } from "@/features/supabase-auth-runtime";
import { useViewer, clearViewerCache } from "@/features/access/viewer";

export const Route = createFileRoute("/")({
  component: EntryPage,
});

function Waiting() {
  return (
    <div className="paper-grain flex min-h-screen items-center justify-center">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 animate-pulse bg-primary" aria-hidden />
        <span className="label-mono">正在进入工作区</span>
      </div>
    </div>
  );
}

/** 已登录但资料/角色读取失败：留在入口给出可操作出口，避免与登录页互相跳转 */
function ViewerBlocked({ message }: { message: string }) {
  const authActions = createAuthActions("basic_auth");
  return (
    <div className="paper-grain flex min-h-screen items-center justify-center px-6">
      <div role="alert" className="w-full max-w-md border border-destructive/40 bg-card p-6">
        <p className="label-mono text-destructive">入口受阻</p>
        <p className="mt-3 font-display text-lg font-semibold text-ink">{message}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          账号已登录，但角色信息未能读取。可以刷新重试，或退出后换用管理员分配的账号重新登录。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-10 items-center bg-ink px-4 font-mono text-[0.72rem] tracking-[0.12em] text-background uppercase transition-colors hover:bg-primary"
          >
            刷新重试
          </button>
          <button
            type="button"
            onClick={async () => {
              clearViewerCache();
              await authActions.signOut();
              window.location.href = `${import.meta.env.BASE_URL}login`;
            }}
            className="inline-flex h-10 items-center border border-line-strong px-4 font-mono text-[0.72rem] tracking-[0.12em] uppercase transition-colors hover:bg-secondary"
          >
            退出登录
          </button>
        </div>
      </div>
    </div>
  );
}

/** 单入口：先看登录态，再按角色分流到工作台或管理端 */
function EntryPage() {
  const { status } = useAuth();
  const viewer = useViewer();

  const decision =
    status === "loading"
      ? "等待登录态"
      : status === "anonymous" || status === "error"
        ? "跳转登录页"
        : viewer.phase === "loading"
          ? "等待角色"
          : viewer.phase === "error"
            ? "角色读取失败"
            : viewer.viewer.role === "admin"
              ? "跳转管理端"
              : "跳转工作台";
  console.info("[entry] 入口分流", { status, viewerPhase: viewer.phase, decision });

  if (status === "loading") return <Waiting />;
  if (status === "anonymous" || status === "error") return <Navigate to="/login" replace />;

  if (viewer.phase === "loading") return <Waiting />;
  if (viewer.phase === "error") return <ViewerBlocked message={viewer.message} />;

  return <Navigate to={viewer.viewer.role === "admin" ? "/admin" : "/me"} replace />;
}
