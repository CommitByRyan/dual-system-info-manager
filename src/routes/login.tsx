import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Github } from "lucide-react";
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

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

const ACCOUNT_NOTES = [
  { key: "01", label: "账号由管理员创建", detail: "不开放自助注册，初始密码由管理员下发" },
  { key: "02", label: "角色自动分流", detail: "普通用户进入工作台，管理员进入管理端" },
  { key: "03", label: "数据留在云端", detail: "信息条目与订阅链接随账号长期保留" },
];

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
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-ink px-10 py-12 text-background lg:flex lg:px-14 lg:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div className="relative flex items-center justify-between">
          <Brand inverse />
          <span className="font-mono text-[0.6rem] tracking-[0.28em] text-background/50">SECURE ACCESS</span>
        </div>

        <div className="relative mt-10 max-w-xl lg:mt-0">
          <p className="font-mono text-[0.66rem] tracking-[0.3em] text-background/55 uppercase">
            Information &amp; Subscription
          </p>
          <h1 className="mt-5 font-display text-[2.6rem] leading-[1.05] font-semibold tracking-tight sm:text-[3.6rem]">
            信息归档
            <span className="block text-background/45">订阅直达</span>
          </h1>
          <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-background/70">
            一个入口管理两类角色：用户在桌面维护自己的信息条目，管理员在后台统管账号、审阅内容并推送订阅链接。
          </p>

          <dl className="mt-8 grid gap-px border border-background/20 sm:grid-cols-3">
            {accountNotes.map((note) => (
              <div key={note.key} className="border-background/15 bg-ink p-5 sm:border-r sm:last:border-r-0">
                <dt className="font-mono text-[0.65rem] tracking-[0.2em] text-background/50">{note.key}</dt>
                <dd className="mt-2.5 font-display text-base font-medium text-background">{note.label}</dd>
                <dd className="mt-1.5 text-[0.82rem] leading-relaxed text-background/65">{note.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative mt-8 font-mono text-[0.62rem] tracking-[0.2em] text-background/45">
          INFOHUB / 双端信息管理 · 所有数据存储于云端
        </p>
      </section>

      <section className="paper-grain flex items-start justify-center px-5 py-10 sm:items-center sm:px-10 sm:py-12">
        <div className="w-full max-w-sm">
          <AuthEntryGate
            mode="login"
            status={status}
            authenticatedPath="/"
            loadingFallback={
              <div className="border border-border bg-card p-6">
                <span className="label-mono">正在恢复登录状态</span>
                <div className="mt-4 space-y-2">
                  <div className="h-3 w-2/3 animate-pulse bg-secondary" />
                  <div className="h-3 w-1/2 animate-pulse bg-secondary" />
                </div>
              </div>
            }
            errorFallback={
              <div role="alert" className="border border-destructive/40 bg-card p-6 text-sm text-destructive">
                登录状态加载失败，请刷新页面重试。
              </div>
            }
          >
            <div className="border border-line-strong bg-card p-6 shadow-[0_1px_0_0_var(--line-strong)] sm:p-8">
              <p className="label-mono">Sign in / 登录</p>
              <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-ink">
                使用账号登录
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {allowSelfSignup
                  ? "使用用户名和密码登录；没有账号可以前往独立注册页创建普通账号。"
                  : "用户名与密码由管理员分配。忘记密码请联系管理员重置。"}
              </p>

              {githubEnabled && (
                <>
                  <button
                    type="button"
                    onClick={() => void authActions.signInWithGitHub()}
                    className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 border border-line-strong bg-ink font-mono text-[0.72rem] tracking-[0.12em] text-background uppercase transition-colors hover:bg-primary"
                  >
                    <Github className="h-4 w-4" aria-hidden />
                    使用 GitHub 登录
                  </button>
                  <div className="my-5 flex items-center gap-3">
                    <span className="h-px flex-1 bg-border" />
                    <span className="font-mono text-[0.6rem] tracking-[0.16em] text-muted-foreground">
                      OR
                    </span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                </>
              )}

              {allowSelfSignup && (
                <Link
                  to="/register"
                  className="mt-6 flex h-11 items-center justify-between border border-line-strong px-3 font-mono text-[0.68rem] tracking-[0.1em] uppercase transition-colors hover:border-ink hover:text-primary"
                >
                  <span>还没有账号？</span>
                  <span>独立注册 →</span>
                </Link>
              )}

              <div className="auth-panel mt-7">
                <PasswordLoginForm signIn={authActions.signIn} />
              </div>

              <div className="mt-7 border-t border-border pt-4">
                <p className="font-mono text-[0.6rem] leading-relaxed tracking-[0.1em] text-muted-foreground">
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
