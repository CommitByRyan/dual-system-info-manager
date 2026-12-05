import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { createAuthActions } from "@/features/supabase-auth-runtime";
import { Brand } from "@/components/brand";
import { RoleBadge } from "@/components/ui-kit";
import { clearViewerCache, type Viewer } from "@/features/access/viewer";
import { cn } from "@/lib/utils";

const authActions = createAuthActions("basic_auth");

export type ShellNavItem = { to: string; label: string; hint: string };

export function ConsoleShell({
  viewer,
  nav,
  children,
}: {
  viewer: Viewer;
  nav: ShellNavItem[];
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const activeNavTo = nav
    .filter((item) => pathname === item.to || pathname.startsWith(`${item.to}/`))
    .sort((a, b) => b.to.length - a.to.length)[0]?.to;
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authActions.signOut();
      clearViewerCache();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="lg:grid lg:min-h-screen lg:grid-cols-[16.5rem_1fr]">
        <aside className="app-shell-top border-b border-line-strong bg-card lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0 lg:pt-0">
          <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 lg:px-6 lg:pt-7">
            <Brand />
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 font-mono text-[0.64rem] tracking-[0.14em] text-muted-foreground uppercase transition-colors hover:text-primary disabled:opacity-60 lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              {signingOut ? "退出中" : "退出"}
            </button>
          </div>

          <div className="hidden px-6 pb-5 lg:block">
            <span className="label-mono">当前身份</span>
            <p className="mt-1.5 truncate font-display text-lg font-semibold text-ink">{viewer.username}</p>
            <div className="mt-2">
              <RoleBadge role={viewer.role} />
            </div>
          </div>

          <nav
            aria-label="主导航"
            className="nav-rail flex gap-1 overflow-x-auto border-t border-border px-4 py-2 lg:flex-col lg:gap-0.5 lg:border-t-0 lg:px-3 lg:py-0"
          >
            {nav.map((item, index) => {
              const active = activeNavTo === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "group flex shrink-0 items-center gap-2.5 rounded-sm px-3 py-3 transition-colors lg:shrink lg:py-2.5",
                    active ? "bg-ink text-background" : "text-ink-soft hover:bg-secondary"
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[0.62rem] tracking-[0.1em]",
                      active ? "text-background/60" : "text-muted-foreground"
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-sm font-medium whitespace-nowrap">{item.label}</span>
                  <span
                    className={cn(
                      "ml-auto hidden font-mono text-[0.58rem] tracking-[0.12em] lg:block",
                      active ? "text-background/50" : "text-muted-foreground/70"
                    )}
                  >
                    {item.hint}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden border-t border-border px-6 py-5 lg:block">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex w-full items-center justify-between rounded-sm border border-line-strong px-3 py-2 font-mono text-[0.66rem] tracking-[0.14em] text-ink-soft uppercase transition-colors hover:border-ink hover:text-primary disabled:opacity-60"
            >
              {signingOut ? "正在退出" : "退出登录"}
              <LogOut className="h-3.5 w-3.5" aria-hidden />
            </button>
            <p className="mt-4 font-mono text-[0.58rem] leading-relaxed tracking-[0.1em] text-muted-foreground/80">
              INFOHUB · 信息与订阅
              <br />
              数据实时同步至云端
            </p>
          </div>
        </aside>

        <main className="app-shell-bottom min-w-0">
          <div className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-7 sm:py-9 lg:px-10 lg:py-12">{children}</div>
        </main>
      </div>
    </div>
  );
}