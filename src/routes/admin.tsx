import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RequireViewer } from "@/features/access/RequireViewer";

// 页面组件按需加载：管理端代码不进首屏 chunk。
const AdminUsersPage = lazy(() =>
  import("@/components/admin-users-page").then((m) => ({ default: m.AdminUsersPage })),
);

const fallback = <div className="px-6 py-10 font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">页面加载中…</div>;

export const Route = createFileRoute("/admin")({
  component: () => (
    <RequireViewer role="admin">
      {(viewer) => (
        <Suspense fallback={fallback}>
          <AdminUsersPage viewer={viewer} />
        </Suspense>
      )}
    </RequireViewer>
  ),
});
