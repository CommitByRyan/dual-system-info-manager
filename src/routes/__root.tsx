// 根布局：Provider 放这里；页面路由在 src/routes/ 下单独建文件，勿堆进 index.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import {
  Outlet,
  Navigate,
  createRootRouteWithContext,
  useNavigate,
  useRouterState,
} from '@tanstack/react-router';
import { AuthProvider, createAuthActions } from '@/features/supabase-auth-runtime';
import { clearViewerCache } from '@/features/access/viewer';

/**
 * 路由层兜底卡：任何渲染异常或未匹配路由都必须给出可读出口，
 * 不再 return null —— 白屏会让第三方脚本报错与应用真实故障看起来一样。
 */
function RouteFallbackCard({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  const navigate = useNavigate();
  const authActions = createAuthActions('basic_auth');

  async function backToLogin() {
    clearViewerCache();
    await authActions.signOut();
    await navigate({ to: '/login', replace: true });
  }

  return (
    <div className="paper-grain flex min-h-screen items-center justify-center px-6">
      <div
        role="alert"
        className="w-full max-w-md border border-line-strong bg-card p-7 shadow-[0_24px_64px_rgb(18_20_19_/_0.12)]"
      >
        <p className="label-mono text-destructive">{label}</p>
        <h1 className="mt-3 font-display text-2xl font-semibold text-ink">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-11 items-center bg-ink px-4 font-mono text-[0.7rem] tracking-[0.12em] text-background uppercase transition-colors hover:bg-signal"
          >
            重试
          </button>
          <button
            type="button"
            onClick={backToLogin}
            className="inline-flex h-11 items-center border border-line-strong bg-card px-4 font-mono text-[0.7rem] tracking-[0.12em] uppercase transition-colors hover:bg-secondary"
          >
            回到登录页
          </button>
        </div>
      </div>
    </div>
  );
}

function NotFoundComponent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // 非首页的未知路径仍回入口，由入口按登录态与角色分流
  if (pathname !== '/') return <Navigate to="/" replace />;
  return (
    <RouteFallbackCard
      label="404 / 未找到"
      title="没有这个页面"
      description="入口页本身未能匹配到内容。可以重试，或回到登录页重新进入对应工作台。"
    />
  );
}

function ErrorComponent({ error }: { error: unknown; reset: () => void }) {
  // 保留原始错误，便于在预览日志面板按 route 关键字定位真实故障
  console.error('[route] 页面渲染异常', error);
  return (
    <RouteFallbackCard
      label="RENDER ERROR / 页面加载异常"
      title="这一页没能正常打开"
      description="应用在该页面遇到了渲染问题。可先重试；若持续失败，请回到登录页重新进入，或联系管理员核对账号权限。"
    />
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem storageKey="meoo-theme">
        <AuthProvider>
          <Outlet />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
