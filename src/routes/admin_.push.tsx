import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RequireViewer } from "@/features/access/RequireViewer";

const AdminPushPage = lazy(() =>
  import("@/components/admin-push-page").then((m) => ({ default: m.AdminPushPage })),
);

const fallback = <div className="px-6 py-10 font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">页面加载中…</div>;

export const Route = createFileRoute("/admin_/push")({
  component: () => (
    <RequireViewer role="admin">
      {(viewer) => (
        <Suspense fallback={fallback}>
          <AdminPushPage viewer={viewer} />
        </Suspense>
      )}
    </RequireViewer>
  ),
});
