import type { ReactNode } from "react";
import { Navigate } from "@tanstack/react-router";
import { AuthGate, useAuth } from "@/features/supabase-auth-runtime";
import { useViewer, type Viewer } from "./viewer";
import type { UserRole } from "@/features/data/types";
import { Link } from "@tanstack/react-router";

function SceneLoading({ label = "正在校验身份" }: { label?: string }) {
  return (
    <div className="paper-grain flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm border border-border bg-card p-6">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse bg-primary" aria-hidden />
          <span className="label-mono">{label}</span>
        </div>
        <div className="mt-5 space-y-2">
          <div className="h-3 w-2/3 animate-pulse bg-secondary" />
          <div className="h-3 w-1/2 animate-pulse bg-secondary" />
        </div>
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}

function SceneError({ message }: { message: string }) {
  return (
    <div className="paper-grain flex min-h-screen items-center justify-center px-6">
      <div role="alert" className="w-full max-w-md border border-destructive/40 bg-card p-6">
        <p className="label-mono text-destructive">访问受阻</p>
        <p className="mt-3 font-display text-lg font-semibold text-ink">{message}</p>
        <p className="mt-2 text-sm text-muted-foreground">请刷新页面重试；若持续失败，请联系管理员核对账号权限。</p>
      </div>
    </div>
  );
}

function RoleMismatch({ actual, expected }: { actual: UserRole; expected: UserRole }) {
  if (expected === "user" && actual === "admin") {
    return <Navigate to="/admin" replace />;
  }
  return (
    <div className="paper-grain flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md border border-line-strong bg-card p-7">
        <p className="label-mono">403 / 无权限</p>
        <h1 className="mt-3 font-display text-2xl font-semibold text-ink">这里是管理端专属区域</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          当前账号是普通用户，无法访问用户管理。请回到你的工作台继续维护信息与查看订阅。
        </p>
        <Link
          to="/me"
          className="mt-6 inline-flex h-10 items-center bg-ink px-4 font-mono text-[0.72rem] tracking-[0.12em] text-background uppercase transition-colors hover:bg-primary"
        >
          返回我的工作台
        </Link>
      </div>
    </div>
  );
}

/**
 * 登录 + 角色双重守卫：未登录交给 AuthGate 回登录页，角色不符按需求分别处理。
 */
export function RequireViewer({
  role,
  children,
}: {
  role: UserRole;
  children: (viewer: Viewer) => ReactNode;
}) {
  const { status } = useAuth();
  const viewerState = useViewer();

  return (
    <AuthGate
      status={status}
      loginPath="/login"
      loadingFallback={<SceneLoading />}
      errorFallback={<SceneError message="登录状态加载失败" />}
    >
      {viewerState.phase === "loading" ? (
        <SceneLoading />
      ) : viewerState.phase === "error" ? (
        <SceneError message={viewerState.message} />
      ) : viewerState.viewer.role !== role ? (
        <RoleMismatch actual={viewerState.viewer.role} expected={role} />
      ) : (
        children(viewerState.viewer)
      )}
    </AuthGate>
  );
}