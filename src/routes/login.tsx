import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Github } from "lucide-react";
import {
  AuthEntryGate,
  PasswordLoginForm,
  useAuth,
} from "@/features/supabase-auth-runtime";
import { createAuthActions } from "@/features/supabase-auth-runtime";
import { Brand } from "@/components/brand";

const authActions = createAuthActions("basic_auth");

const SELF_SIGNUP_NOTES = [
  { key: "01", label: "普通账号独立注册", detail: "没有账号可自行创建普通账号" },
  { key: "02", label: "角色自动分流", detail: "普通用户进入工作台，管理员进入管理端" },
  { key: "03", label: "管理员账号内置", detail: "管理员账号由系统预置，不通过公开注册创建" },
];

const ACCOUNT_NOTES = [
  { key: "01", label: "账号由管理员创建", detail: "不开放自助注册，初始密码由管理员下发" },
  { key: "02", label: "角色自动分流", detail: "普通用户进入工作台，管理员进入管理端" },
  { key: "03", label: "数据留在云端", detail: "信息条目与订阅链接随账号长期保留" },
];

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const { status } = useAuth();
  const allowSelfSignup = import.meta.env.VITE_ALLOW_SELF_SIGNUP === "true";
  const githubEnabled = import.meta.env.VITE_AUTH_GITHUB_ENABLED === "true";
  const accountNotes = allowSelfSignup ? SELF_SIGNUP_NOTES : ACCOUNT_NOTES;

  useEffect(() => {
    console.info("[login] 布局模式", {
      viewportWidth: window.innerWidth,
      introVisible: window.matchMedia("(min-width: 1024px)").matches,
    });
  }, []);

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.08fr_0.92fr]">
      <section className="archive-cover relative hidden flex-col justify-between overflow-hidden px-10 py-12 text-background lg:flex lg:px-16 lg:py-12">
        <div aria-hidden className="pointer-events-none absolute top-0 right-0 h-full w-24 border-l border-background/10" />
        <div aria-hidden className="pointer-events-none absolute top-24 right-10 font-display text-[8rem] leading-none font-bold text-background/[0.035]">
          01
        </div>
        <div className="relative flex items-center justify-between">
          <Brand inverse />
          <span className="font-mono text-[0.58rem] tracking-[0.28em] text-background/50">SECURE ACCESS / 01</span>
        </div>

        <div className="relative mt-12 max-w-2xl lg:mt-0">
          <h1 className="mt-6 font-display text-[3.1rem] leading-[0.98] font-semibold tracking-[-0.035em] sm:text-[4.4rem]">
            信息归档
            <span className="block text-signal">订阅直达</span>
          </h1>
          <p className="mt-8 max-w-lg text-[0.95rem] leading-relaxed text-background/70">
            一个入口管理两类角色：用户在桌面维护自己的信息条目，管理员在后台统管账号、审阅内容并推送订阅链接。
          </p>

          <dl className="mt-10 grid gap-px border border-background/18 bg-background/10 sm:grid-cols-3">
            {accountNotes.map((note) => (
              <div key={note.key} className="bg-ink/75 p-5 sm:border-r sm:last:border-r-0 sm:border-background/12">
                <dt className="font-mono text-[0.58rem] tracking-[0.2em] text-background/50">{note.key}</dt>
                <dd className="mt-3 font-display text-[0.95rem] font-medium text-background">{note.label}</dd>
                <dd className="mt-2 text-[0.78rem] leading-relaxed text-background/60">{note.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative mt-10 flex items-center justify-between border-t border-background/15 pt-5 font-mono text-[0.58rem] tracking-[0.18em] text-background/40">
          <span>INFOHUB / ARCHIVE TERMINAL</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </p>
      </section>

      <section className="paper-grain flex items-start justify-center px-5 py-10 sm:items-center sm:px-10 sm:py-12 lg:px-14">
        <div className="w-full max-w-[24rem]">
          <div className="mb-7 flex items-center justify-between lg:hidden">
            <Brand />
            <span className="font-mono text-[0.56rem] tracking-[0.2em] text-muted-foreground">LOGIN / 01</span>
          </div>
          <AuthEntryGate
            mode="login"
            status={status}
            authenticatedPath="/"
            loadingFallback={
              <div className="border border-line-strong bg-card p-6">
                <span className="label-mono">正在恢复登录状态</span>
                <div className="mt-4 space-y-2">
                  <div className="h-3 w-2/3 animate-pulse bg-secondary" />
                  <div className="h-3 w-1/2 animate-pulse bg-secondary" />
                </div>
              </div>
            }
            errorFallback={
              <div role="alert" className="border border-destructive/40 bg-card p-6 text-sm leading-relaxed text-destructive">
                登录状态加载失败，请刷新页面重试。
              </div>
            }
          >
            <div className="border border-line-strong bg-card/95 p-6 shadow-[0_24px_64px_rgb(18_20_19_/_0.12)] sm:p-8">
              <div className="flex items-start justify-between border-b border-border pb-5">
                <div>
                  <p className="label-mono">Sign in / 登录</p>
                  <h2 className="mt-2 font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] text-ink">
                    进入档案系统
                  </h2>
                </div>
                <span className="border border-signal/40 bg-signal/10 px-2 py-1 font-mono text-[0.56rem] tracking-[0.12em] text-signal-text uppercase">
                  Open
                </span>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-archive-green">
                {allowSelfSignup
                  ? "使用用户名和密码登录；没有账号可以前往独立注册页创建普通账号。"
                  : "用户名与密码由管理员分配。忘记密码请联系管理员重置。"}
              </p>

              <div className="auth-panel mt-7">
                <PasswordLoginForm signIn={authActions.signIn} />
              </div>

              {githubEnabled ? (
                <button
                  type="button"
                  onClick={() => void authActions.signInWithGitHub()}
                  className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 border border-line-strong bg-background font-mono text-[0.66rem] tracking-[0.14em] text-ink uppercase transition-colors hover:border-ink hover:bg-secondary"
                >
                  <Github className="h-4 w-4" aria-hidden />
                  使用 GitHub 登录
                </button>
              ) : null}

              {allowSelfSignup ? (
                <Link
                  to="/register"
                  className="mt-4 flex h-11 items-center justify-between border border-line-strong bg-background px-3 font-mono text-[0.62rem] tracking-[0.12em] text-ink-soft uppercase transition-colors hover:border-signal-text hover:text-signal-text"
                >
                  <span>还没有账号？</span>
                  <span className="inline-flex items-center gap-1">独立注册 <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></span>
                </Link>
              ) : null}

              <div className="mt-7 border-t border-border pt-4">
                <p className="font-mono text-[0.56rem] leading-relaxed tracking-[0.1em] text-muted-foreground">
                  {allowSelfSignup
                    ? "普通账号可独立注册；管理员账号由系统内置"
                    : "首次使用请以管理员分配的账号登录"}
                  <br />
                  登录后将按角色自动进入对应工作区
                </p>
              </div>
            </div>
          </AuthEntryGate>
        </div>
      </section>
    </div>
  );
}
