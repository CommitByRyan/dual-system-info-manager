import { createFileRoute, Link } from "@tanstack/react-router";
import { Brand } from "@/components/brand";
import {
  AuthEntryGate,
  PasswordSignUpForm,
  createAuthActions,
  useAuth,
} from "@/features/supabase-auth-runtime";

const authActions = createAuthActions("basic_auth");

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

const REGISTER_NOTES = [
  { key: "01", label: "创建普通账号", detail: "注册成功后直接进入自己的信息工作台" },
  { key: "02", label: "数据独立隔离", detail: "账号、信息条目与订阅由数据库 RLS 隔离" },
  { key: "03", label: "管理员账号内置", detail: "管理入口由系统预置账号维护，不通过公开注册创建" },
];

function RegisterPage() {
  const { status } = useAuth();
  const allowSelfSignup = import.meta.env.VITE_ALLOW_SELF_SIGNUP === "true";

  return (
    <div className="grid min-h-dvh lg:grid-cols-[0.9fr_1.1fr]">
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
          <span className="font-mono text-[0.6rem] tracking-[0.28em] text-background/50">OPEN REGISTRATION</span>
        </div>
        <div className="relative mt-10 max-w-xl lg:mt-0">
          <p className="font-mono text-[0.66rem] tracking-[0.3em] text-background/55 uppercase">
            Independent account
          </p>
          <h1 className="mt-5 font-display text-[2.6rem] leading-[1.05] font-semibold tracking-tight sm:text-[3.6rem]">
            独立注册
            <span className="block text-background/45">从自己的账号开始</span>
          </h1>
          <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-background/70">
            普通用户可以在这里独立创建账号，注册完成后进入自己的工作台。管理员账号由系统预置，不需要通过公开注册获得。
          </p>
          <dl className="mt-8 grid gap-px border border-background/20 sm:grid-cols-3">
            {REGISTER_NOTES.map((note) => (
              <div key={note.key} className="border-background/15 bg-ink p-5 sm:border-r sm:last:border-r-0">
                <dt className="font-mono text-[0.65rem] tracking-[0.2em] text-background/50">{note.key}</dt>
                <dd className="mt-2.5 font-display text-base font-medium text-background">{note.label}</dd>
                <dd className="mt-1.5 text-[0.82rem] leading-relaxed text-background/65">{note.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="relative mt-8 font-mono text-[0.62rem] tracking-[0.2em] text-background/45">
          INFOHUB / 独立注册 · 所有数据存储于云端
        </p>
      </section>

      <section className="paper-grain flex items-start justify-center px-5 py-10 sm:items-center sm:px-10 sm:py-12">
        <div className="w-full max-w-sm">
          <div className="mb-5 flex items-center justify-between">
            <div className="lg:hidden">
              <Brand />
            </div>
            <Link
              to="/login"
              className="ml-auto font-mono text-[0.62rem] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:text-primary"
            >
              ← 返回登录
            </Link>
          </div>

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
              <p className="label-mono">Sign up / 独立注册</p>
              <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-ink">
                创建普通账号
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                注册成功后自动进入个人工作台。用户名至少 3 位，密码至少 6 位。
              </p>

              <div className="auth-panel mt-7">
                {allowSelfSignup ? (
                  <PasswordSignUpForm signUp={authActions.signUp} />
                ) : (
                  <div role="status" className="border border-border bg-secondary/40 p-4 text-sm leading-relaxed text-muted-foreground">
                    当前部署未开放自助注册，请联系管理员分配账号。
                  </div>
                )}
              </div>

              <div className="mt-7 border-t border-border pt-4">
                <p className="font-mono text-[0.6rem] leading-relaxed tracking-[0.1em] text-muted-foreground">
                  公开注册只创建普通用户
                  <br />
                  管理员账号由系统内置，登录后进入管理端
                </p>
              </div>
            </div>
          </AuthEntryGate>
        </div>
      </section>
    </div>
  );
}
