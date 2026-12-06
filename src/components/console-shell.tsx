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
    <div className="min-h-screen">
      <div className="lg:grid lg:min-h-screen lg:grid-cols-[17.5rem_1fr]">
        <aside className="archive-index app-shell-top border-b border-background/15 lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0">
          <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-4 lg:px-6 lg:pt-8">
            <Brand inverse />
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 border border-background/25 px-2 py-2 font-mono text-[0.6rem] tracking-[0.14em] text-background/75 uppercase transition-colors hover:border-signal-text hover:text-signal-text disabled:opacity-60 lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              {signingOut ? "退出中" : "退出"}
            </button>
          </div>

          <div className="hidden border-y border-background/12 px-6 py-6 lg:block">
            <span className="font-mono text-[0.56rem] tracking-[0.2em] text-background/45 uppercase">
              Custodian / 当前身份
            </span>
            <p className="mt-2 truncate font-display text-xl font-semibold tracking-[-0.02em] text-background">
              {viewer.username}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <RoleBadge role={viewer.role} />
              <span className="font-mono text-[0.56rem] tracking-[0.1em] text-background/40">
                ID {viewer.id.slice(0, 6)}
              </span>
            </div>
          </div>

          <nav
            aria-label="主导航"
            className="nav-rail flex gap-1 overflow-x-auto border-t border-background/10 px-4 py-2 lg:flex-col lg:gap-0 lg:border-t-0 lg:px-3 lg:py-6"
          >
            <span className="label-mono hidden px-4 pb-3 text-background/40 lg:block">Index / 档案索引</span>
            {nav.map((item, index) => {
              const active = activeNavTo === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "archive-marker group relative flex shrink-0 items-center gap-3 px-4 py-3 transition-colors lg:shrink lg:py-4",
                    active
                      ? "bg-background/10 text-background"
                      : "text-background/60 hover:bg-background/5 hover:text-background"
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[0.6rem] tracking-[0.12em]",
                      active ? "text-signal-text" : "text-background/35"
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-sm font-medium whitespace-nowrap">{item.label}</span>
                  <span
                    className={cn(
                      "ml-auto hidden font-mono text-[0.54rem] tracking-[0.14em] lg:block",
                      active ? "text-background/45" : "text-background/25"
                    )}
                  >
                    {item.hint}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden border-t border-background/12 px-6 py-6 lg:block">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex w-full items-center justify-between border border-background/25 px-3 py-3 font-mono text-[0.62rem] tracking-[0.16em] text-background/75 uppercase transition-colors hover:border-signal-text hover:text-signal-text disabled:opacity-60"
            >
              {signingOut ? "正在退出" : "退出登录"}
              <LogOut className="h-3.5 w-3.5" aria-hidden />
            </button>
            <div className="mt-6 flex items-center gap-3 font-mono text-[0.54rem] tracking-[0.12em] text-background/35">
              <span className="h-px flex-1 bg-background/15" />
              INFOHUB · 2026
              <span className="h-px flex-1 bg-background/15" />
            </div>
          </div>
        </aside>

        <main className="app-shell-bottom min-w-0">
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-14">{children}</div>
        </main>
      </div>
    </div>
  );
}
