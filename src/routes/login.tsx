import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Github } from "lucide-react";
import {
  AuthEntryGate,
  PasswordLoginForm,
  PasswordSignUpForm,
  useAuth,
} from "@/features/supabase-auth-runtime";
import { createAuthActions } from "@/features/supabase-auth-runtime";
import { Brand } from "@/components/brand";

const authActions = createAuthActions("basic_auth");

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
  const [mode, setMode] = useState<"login" | "register">("login");
  const accountNotes = allowSelfSignup
    ? [
        { key: "01", label: "首个账号即管理员", detail: "首位注册用户自动获得管理权限" },
        { key: "02", label: "角色自动分流", detail: "普通用户进入工作台，管理员进入管理端" },
        { key: "03", label: "数据留在云端", detail: "信息条目与订阅链接随账号长期保留" },
      ]
    : ACCOUNT_NOTES;

  useEffect(() => {
    console.info("[login] 布局模式", {
      viewportWidth: window.innerWidth,
      introVisible: window.matchMedia("(min-width: 1024px)").matches,
    });
  }, []);

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-ink px-10 py-12 text-background lg:flex lg:px-14">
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

        <div className="relative mt-14 max-w-xl">
          <p className="font-mono text-[0.66rem] tracking-[0.3em] text-background/55 uppercase">
            Information &amp; Subscription
          </p>
          <h1 className="mt-5 font-display text-[2.6rem] leading-[1.05] font-semibold tracking-tight sm:text-[3.6rem]">
            信息归档
            <span className="block text-background/45">订阅直达</span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-background/65">
            一个入口管理两类角色：用户在桌面维护自己的信息条目，管理员在后台统管账号、审阅内容并推送订阅链接。
          </p>

          <dl className="mt-10 grid gap-px border border-background/20 sm:grid-cols-3">
            {accountNotes.map((note) => (
              <div key={note.key} className="border-background/15 bg-ink p-4 sm:border-r sm:last:border-r-0">
                <dt className="font-mono text-[0.6rem] tracking-[0.2em] text-background/45">{note.key}</dt>
                <dd className="mt-2 font-display text-sm font-medium text-background">{note.label}</dd>
                <dd className="mt-1 text-[0.72rem] leading-relaxed text-background/55">{note.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative mt-12 font-mono text-[0.6rem] tracking-[0.2em] text-background/40">
          INFOHUB / 双端信息管理 · 所有数据存储于云端
        </p>
      </section>

      <section className="paper-grain flex items-center justify-center px-5 py-10 sm:px-10">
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
              <p className="label-mono">
                {mode === "login" ? "Sign in / 登录" : "Sign up / 注册"}
              </p>
              <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-ink">
                {mode === "login" ? "使用账号登录" : "创建你的账号"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {mode === "login"
                  ? allowSelfSignup
                    ? "可自助注册，也可使用管理员分配的账号登录。忘记密码请联系管理员重置。"
                    : "用户名与密码由管理员分配。忘记密码请联系管理员重置。"
                  : "首个注册账号自动成为管理员；后续账号可由管理员创建。"}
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
                <div className="mt-6 grid grid-cols-2 border border-border p-1">
                  <button
                    type="button"
                    aria-pressed={mode === "login"}
                    onClick={() => setMode("login")}
                    className={`h-9 font-mono text-[0.68rem] tracking-[0.12em] uppercase transition-colors ${
                      mode === "login"
                        ? "bg-ink text-background"
                        : "text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    登录
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === "register"}
                    onClick={() => setMode("register")}
                    className={`h-9 font-mono text-[0.68rem] tracking-[0.12em] uppercase transition-colors ${
                      mode === "register"
                        ? "bg-ink text-background"
                        : "text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    注册
                  </button>
                </div>
              )}

              <div className="auth-panel mt-7">
                {mode === "login" ? (
                  <PasswordLoginForm signIn={authActions.signIn} />
                ) : (
                  <PasswordSignUpForm signUp={authActions.signUp} />
                )}
              </div>

              <div className="mt-7 border-t border-border pt-4">
                <p className="font-mono text-[0.6rem] leading-relaxed tracking-[0.1em] text-muted-foreground">
                  {mode === "login"
                    ? allowSelfSignup
                      ? "首次使用可直接注册，首个账号自动成为管理员"
                      : "首次使用请以管理员分配的账号登录"
                    : "注册后按角色自动进入对应工作区"}
                  <br />
                  {mode === "login"
                    ? "登录后将按角色自动进入对应工作区"
                    : "首个账号拥有管理权限，可继续创建其他账号"}
                </p>
              </div>
            </div>
          </AuthEntryGate>
        </div>
      </section>
    </div>
  );
}
