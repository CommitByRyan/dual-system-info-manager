# 双系统信息管理平台

面向两套业务体系的信息归档与订阅下发平台：管理员建号与推送订阅，用户维护自己的条目，Supabase RLS 隔离数据。

[在线演示](https://commitbyryan.github.io/dual-system-info-manager/) · [项目总览](https://commitbyryan.github.io/#/projects.md)

[![CI](https://github.com/CommitByRyan/dual-system-info-manager/actions/workflows/ci.yml/badge.svg)](https://github.com/CommitByRyan/dual-system-info-manager/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/CommitByRyan/dual-system-info-manager/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/CommitByRyan/dual-system-info-manager/actions/workflows/deploy-pages.yml)

## 功能

- 管理员创建账号、修改用户名、重置密码
- 普通用户维护自己的信息条目
- 管理员向指定账号推送订阅链接
- 待支付订阅对普通用户隐藏链接，支付确认后放行
- 首个注册账号自动成为管理员，避免空库无法建号
- GitHub OAuth 登录（可选）与用户名密码登录并存

## 技术栈

React 19 · Vite 7 · TanStack Router · TanStack Query · Supabase（PostgreSQL + RLS + Edge Functions）· Tailwind CSS v4 · Radix UI

## 本地开发

```bash
pnpm install
pnpm dev
```

默认地址：`http://localhost:3015`

```bash
pnpm typecheck
pnpm build
```

## 环境变量

复制 `.env.example` 为 `.env.local`，填入 Supabase 项目的公开配置：

```dotenv
VITE_ONEDAY_APP_ID=your-app-id
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ALLOW_SELF_SIGNUP=true
VITE_AUTH_GITHUB_ENABLED=true
```

`anon key` 是浏览器端公开凭证，权限由 RLS 约束。不要把 `service_role` key 写进前端或提交到仓库。

## GitHub Pages

推送到 `main` 后，`Deploy to GitHub Pages` 工作流会执行类型检查、构建并发布 `dist/`。子路径由 `VITE_BASE_PATH` 控制，当前为 `/dual-system-info-manager/`。

深层路由由 `public/404.html` 回退到应用壳，刷新 `/login`、`/admin/push` 不会落到 GitHub 404。

## Supabase 初始化

1. 新建一个 Supabase 项目。
2. 在 GitHub 仓库的 `production` Environment 或 Actions secrets 中配置：
   - `SUPABASE_ACCESS_TOKEN`
   - `SUPABASE_PROJECT_ID`
   - `SUPABASE_DB_PASSWORD`
3. 手动运行 `Deploy Supabase` 工作流，它会执行 `migrations/` 并部署 `functions/admin-account`、`functions/payment`。
4. 在 Supabase Auth 的 URL Configuration 中把 Site URL 设为 Pages 地址，并加入同一个 Redirect URL。
5. 如需 GitHub 登录，在 Auth Providers 中启用 GitHub，填入 GitHub OAuth App 的 Client ID / Secret，并设置 `VITE_AUTH_GITHUB_ENABLED=true`。

如果使用用户名密码自助注册，需要在 Auth 设置中关闭邮箱确认，或配置可用的 SMTP；当前登录名使用 `username@meoo.local` 形式的内部邮箱。

## 首个管理员

`migrations/20261205_120000_bootstrap_admin_and_github_auth.sql` 会在新用户创建时自动分配角色：

- 数据库里还没有管理员时，第一个注册用户获得 `admin`
- 已有管理员时，后续用户获得 `user`
- 已有数据但缺少管理员时，迁移会把最早创建的账号补成管理员

管理员登录后进入 `/admin`，可以继续创建其他账号、推送订阅。

## CI 与安全

- `CI`：每次推送和 PR 运行类型检查与构建
- `CodeQL`：JavaScript / TypeScript 静态安全分析
- `Dependency Review`：PR 中阻止高危依赖
- `Dependabot`：每周检查 npm 与 GitHub Actions 更新
- `Release`：推送 `v*` tag 时构建 zip 并创建 GitHub Release
- `Deploy Supabase`：手动触发数据库迁移与 Edge Functions 部署

## 目录

```text
src/                    React 前端
  routes/               TanStack Router 页面
  features/data/        数据访问
  features/supabase-auth-runtime/  认证运行时
functions/              Supabase Edge Functions
migrations/             PostgreSQL 迁移
public/                 Pages 静态文件
.github/workflows/      CI、CodeQL、Release、Pages、Supabase 部署
```
