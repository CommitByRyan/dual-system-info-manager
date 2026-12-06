import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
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
    <div className="grid min-h-dvh lg:grid-cols-[0.95fr_1.05fr]">
      <section className="archive-cover relative hidden flex-col justify-between overflow-hidden px-10 py-12 text-background lg:flex lg:px-16 lg:py-12">
        <div aria-hidden className="pointer-events-none absolute top-0 right-0 h-full w-24 border-l border-background/10" />
        <div aria-hidden className="pointer-events-none absolute top-24 right-10 font-display text-[8rem] leading-none font-bold text-background/[0.035]">
          02
        </div>
        <div className="relative flex items-center justify-between">
          <Brand inverse />
          <span className="font-mono text-[0.58rem] tracking-[0.28em] text-background/50">OPEN REGISTRATION / 02</span>
        </div>
        <div className="relative mt-10 max-w-xl lg:mt-0">
          <h1 className="mt-6 font-display text-[3.1rem] leading-[0.98] font-semibold tracking-[-0.035em] sm:text-[4.4rem]">
            独立注册
            <span className="block text-signal">从自己的账号开始</span>
          </h1>
          <p className="mt-8 max-w-lg text-[0.95rem] leading-relaxed text-background/70">
            普通用户可以在这里独立创建账号，注册完成后进入自己的工作台。管理员账号由系统预置，不需要通过公开注册获得。
          </p>
          <dl className="mt-10 grid gap-px border border-background/18 bg-background/10 sm:grid-cols-3">
            {REGISTER_NOTES.map((note) => (
              <div key={note.key} className="bg-ink/75 p-5 sm:border-r sm:last:border-r-0 sm:border-background/12">
                <dt className="font-mono text-[0.58rem] tracking-[0.2em] text-background/50">{note.key}</dt>
                <dd className="mt-3 font-display text-[0.95rem] font-medium text-background">{note.label}</dd>
                <dd className="mt-2 text-[0.78rem] leading-relaxed text-background/60">{note.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="relative mt-10 flex items-center justify-between border-t border-background/15 pt-5 font-mono text-[0.58rem] tracking-[0.18em] text-background/40">
          <span>INFOHUB / NEW CUSTODIAN</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </p>
      </section>

      <section className="paper-grain flex items-start justify-center px-5 py-10 sm:items-center sm:px-10 sm:py-12 lg:px-14">
        <div className="w-full max-w-[24rem]">
          <div className="mb-5 flex items-center justify-between">
            <div className="lg:hidden">
              <Brand />
            </div>
            <Link
              to="/login"
              className="ml-auto inline-flex items-center gap-1 font-mono text-[0.6rem] tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:text-signal-text"
            >
              ← 返回登录 <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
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
                  <p className="label-mono">Sign up / 独立注册</p>
                  <h2 className="mt-2 font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] text-ink">
                    创建普通账号
                  </h2>
                </div>
                <span className="border border-signal/40 bg-signal/10 px-2 py-1 font-mono text-[0.56rem] tracking-[0.12em] text-signal-text uppercase">
                  User
                </span>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-archive-green">
                注册成功后自动进入个人工作台。用户名至少 3 位，密码至少 6 位。
              </p>

              <div className="auth-panel mt-7">
                {allowSelfSignup ? (
                  <PasswordSignUpForm signUp={authActions.signUp} />
                ) : (
                  <div role="status" className="border border-line-strong bg-secondary/40 p-4 text-sm leading-relaxed text-archive-green">
                    当前部署未开放自助注册，请联系管理员分配账号。
                  </div>
                )}
              </div>

              <div className="mt-7 border-t border-border pt-4">
                <p className="font-mono text-[0.56rem] leading-relaxed tracking-[0.1em] text-muted-foreground">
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
