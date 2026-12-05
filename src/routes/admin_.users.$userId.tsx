import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RequireViewer } from "@/features/access/RequireViewer";

const AdminUserDetail = lazy(() =>
  import("@/components/admin-user-detail").then((m) => ({ default: m.AdminUserDetail })),
);

const fallback = <div className="px-6 py-10 font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase">页面加载中…</div>;

export const Route = createFileRoute("/admin_/users/$userId")({
  component: UserDetailRoute,
});

function UserDetailRoute() {
  const { userId } = Route.useParams();
  return (
    <RequireViewer role="admin">
      {(viewer) => (
        <Suspense fallback={fallback}>
          <AdminUserDetail viewer={viewer} userId={userId} />
        </Suspense>
      )}
    </RequireViewer>
  );
}
