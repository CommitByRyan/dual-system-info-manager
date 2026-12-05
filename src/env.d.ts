/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 开启用户名密码自助注册；需要 Supabase Auth 关闭邮箱确认或配置可用 SMTP。 */
  readonly VITE_ALLOW_SELF_SIGNUP?: string;
  /** 开启 GitHub OAuth 登录；需要在 Supabase Auth 中启用 GitHub provider。 */
  readonly VITE_AUTH_GITHUB_ENABLED?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
