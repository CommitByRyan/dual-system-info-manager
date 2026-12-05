# AGENTS.md

## 依赖

- `@supabase/supabase-js`：认证与数据库客户端（由 Meoo Cloud 生成 `src/supabase/client.ts`）。
- `@tanstack/react-router`：文件式路由（`src/routes/**`，生成树 `src/routeTree.gen.ts` 不可手改）。
- `lucide-react`：图标（按需 tree-shaking，产物已单独分桶）。
- `src/components/ui/` 仅保留业务真正用到的 `button` / `dialog` / `alert-dialog`（对应 radix 依赖 `react-slot` / `react-dialog` / `react-alert-dialog`）；模板预置的其余 43 个组件与 `recharts`/`framer-motion`/`sonner`/`cmdk`/`vaul`/`embla`/`react-day-picker`/`react-hook-form`/`zod` 等依赖已删除，需要时再用 shadcn 重新生成。

## 架构

- 认证：`src/features/supabase-auth-runtime` 的 `createAuthActions('basic_auth')` 统一登录/退出，`AuthProvider` 挂在 `src/routes/__root.tsx`。
- 角色：`src/features/access/viewer.ts` 读取 `profiles` + `user_roles` 得到 viewer，模块级缓存避免重复查询；`RequireViewer` 负责登录态、角色分流与 403。
- 数据访问：`src/features/data/*` 只做 Supabase 查询与校验，页面组件不直接拼 SQL/查询；写操作统一 `.select()` 回读确认影响行数。
- 权限：全部由数据库 RLS 承担，管理员策略通过 `has_role(auth.uid(),'admin')`（SECURITY DEFINER）判断，避免策略自引用递归。
- 账号管理：创建用户、改用户名、重置密码走 Edge Function `functions/admin-account/index.ts`，用 service role 调 `auth.admin.*`，并先校验调用者管理员身份。
- 分包：`src/routes/{admin,me,admin_.push,admin_.users.$userId}.tsx` 用 `React.lazy` 动态导入页面组件；管理端/用户端各自成独立 chunk；`vite.config.ts` 用函数式 `manualChunks` 拆出 `vendor-react/router/supabase/radix/icons`，并用 `optimizeDeps.include` 固定 dev 预构建清单。

## 踩过的坑

- 平台没有用户名登录，登录名映射为合成邮箱 `<username>@meoo.local`；提示用户只填用户名即可。
- **改用户名必须同步 `auth.users.email`**：`admin-account` 的 `update-username` 只改 `profiles.username` + metadata 时，账号会立刻无法登录（登录按合成邮箱映射）。已在该分支补 `updateUserById({ email: username.toLowerCase()+'@meoo.local' })`。
- `handle_new_user` 触发器建 profile 需 `ON CONFLICT (id) DO NOTHING`，否则管理员建号时重复插入会失败。
- 云函数与 REST 请求需带 `OneDay-App-Id`；REST 的 `apikey` 必须是 anon key，`Authorization` 才是用户 token，两者混用会直接 401。
- 用户详情查询查不到记录时返回 `null` 而不是抛错，页面才能渲染「用户不存在」空态。
- 入口页 `/` 必须先判登录态再判角色：`useViewer()` 在未登录时永远停在 `loading`，若把角色等待排在匿名跳转之前，页面会卡在「正在进入工作区」且永远进不了登录页；已登录但角色读取失败时也不能回 `/login`（会与 `AuthEntryGate` 互相弹跳），应就地给出重试/退出卡片。
- 根路由的 `errorComponent` / `notFoundComponent` 禁止 `return null`：白屏会让浏览器扩展注入产生的 `SecurityError` 与应用真实故障无法区分。统一渲染可读兜底卡（重试 / 回到登录页），并保留 `console.error` 原始错误。
- 预览里 `chrome-extension://…/get-video-src.js` 抛出的跨域 `SecurityError` 来自用户浏览器的视频嗅探扩展（它会在页面里创建 `html2canvas` iframe 并遍历帧），应用侧不注入全局错误过滤器去掩盖它。
- **首屏最慢的不是 JS 而是 Google Fonts 的中文全量分片**：`Noto Sans SC` 五个字重会阻塞渲染。现改为中文走系统字体（`PingFang SC` / `Microsoft YaHei`），只异步加载 `Space Grotesk` + `IBM Plex Mono` 两个拉丁族，`<link>` 用 `media="print" + onload` 非阻塞挂载。
- 删除 `src/components/ui/*` 里的死组件对打包体积本身无效（未被引用的模块进不了 bundle），真正的收益是 CSS 从 84 kB 降到 43 kB 与依赖树瘦身（-98 包）；不要为了"减体积"再删业务组件。
- **`admin.push.tsx` 会被 TanStack Router 嵌套进 `admin.tsx`**：文件名点号参与层级匹配，父路由没有 `<Outlet />` 时子页面正文永远不渲染（URL 变了、导航高亮了、内容还是父页）。已改名 `admin_.push.tsx` / `admin_.users.$userId.tsx` 打断嵌套，URL 不变。
- 导航 active 判断不能只用 `pathname.startsWith(item.to)`：`/admin/push` 会同时命中 `/admin` 造成双高亮，需取"最长前缀匹配"的那一项。
- 沙箱截图工具的 `--h5` 走 browser 回退时仍是 1920 桌面视口；真实手机视口验证可用 `/usr/bin/chromium` + puppeteer-core（装在 `tmp/`，390×844 isMobile）脚本化登录逐页截图。