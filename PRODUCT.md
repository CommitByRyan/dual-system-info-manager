# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- 管理员：负责创建与管理账号、代管信息条目、推送订阅链接；通常在后台集中处理账号与内容。
- 普通用户：在个人工作台维护自己的信息条目，并查看管理员推送的订阅链接。
- 两类人员都通过同一个 Web 入口登录，登录后按角色自动进入对应工作区。

## Product Purpose

把"信息归档"和"订阅下发"放进一个按账号隔离的 Web 平台：普通用户保存自己的信息，管理员统一维护账号和链接推送，推送后用户立即可见。成功意味着角色分流清晰、用户能独立注册、内容长期保留且不同账号数据互不可见。

## Positioning

一个由 Supabase 认证、PostgreSQL RLS 和轻量前端组成的信息台账：管理员推送的是直达链接而非支付订单，线下收款后再推送；公开注册只创建普通用户，管理员账号由系统内置。

## Operating Context

- 登录与注册使用用户名密码；内部映射为 `<username>@meoo.local` 合成邮箱。
- 管理员工作台用于用户总览、账号创建/改名/重置密码、用户详情代改、订阅推送。
- 普通用户工作台用于信息条目的增删改和订阅链接查看/复制/打开。
- 主要部署在 GitHub Pages 子路径；深层路由通过 `public/404.html` 回退。

## Capabilities and Constraints

- 支持普通用户独立注册；公开注册页不展示管理员首次注册引导。
- 内置管理员账号由系统预置，公开注册不能创建管理员。
- 订阅推送为免费直发：金额留空，推送后用户立即可见；收款由管理员线下处理。
- 数据访问全部通过 Supabase；页面组件不直接拼 SQL，写操作回读确认。
- 权限由数据库 RLS 承担，管理员策略使用 `has_role(auth.uid(),'admin')`。
- GitHub OAuth 可配置启用；未启用时只显示用户名密码登录。
- 当前技术栈为 React 19、Vite 7、TanStack Router、TanStack Query、Supabase、Tailwind CSS v4、Radix UI、lucide-react。
- 项目约定：`src/routeTree.gen.ts` 不可手改；`@/` 指向 `src/`；不引入新依赖除非必要。

## Brand Commitments

- 产品名为"信息管理平台"，英文标识为 `INFOHUB`。
- 既有语义是"档案 / 台账 / 索引"：信息归档、订阅直达、云端同步；视觉上避免落入默认暖奶油色后台模板。
- 中文用户为主；界面术语保持中文，技术编号与状态标签可用英文。

## Evidence on Hand

- `README.md` 记录功能、环境变量、Pages 部署与 Supabase 初始化。
- `AGENTS.md` 记录认证、角色、数据访问、RLS、路由与历史踩坑。
- 已上线地址：`https://commitbyryan.github.io/dual-system-info-manager/`。
- 既有视觉截图：`work/design-shots-live/1440x900-full.png` 与 `work/design-shots-live/390x844-full.png`。
- 没有真实客户案例、商业背书或定价证据；不得虚构。

## Product Principles

- 角色分流必须一眼可见，用户不应误入不属于自己的工作区。
- 用户数据与管理员操作以安全边界为先，权限在服务端而非前端声明。
- 订阅是即时可见的链接，不再引入支付状态干扰用户。
- 管理员操作要可追溯、可恢复：删除有确认，失败有重试，状态有反馈。
- 中文信息密度高，界面应优先保证扫描效率、状态清晰和移动端可用。

## Accessibility & Inclusion

- 所有关键操作需有可见标签和键盘可达焦点状态。
- 移动端仍可完成登录、注册、信息维护和订阅查看。
- 错误与空状态需说明原因和下一步，不只显示失败。
