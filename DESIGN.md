---
name: 双系统信息管理平台
description: 馆藏档案终端式信息管理后台
colors:
  archive-ink: "#121413"
  neutral-paper: "#D8DBD3"
  paper-card: "#F0F2EB"
  oxidized-terracotta: "#C2653A"
  oxidized-terracotta-text: "#8F3F1F"
  slate-sage: "#6B746E"
  archive-border: "#AAB4AB"
  destructive: "#A83B2A"
  destructive-tint: "rgb(168 59 42 / 0.07)"
  inset-light: "rgb(255 255 255 / 0.35)"
  shadow-black: "#000"
typography:
  display:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  cover-display:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "4.4rem"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  cover-watermark:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "8rem"
    fontWeight: 700
    lineHeight: 1
  auth-display:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "3.1rem"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  compact-headline:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  page-title:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.65
  eyebrow-copy:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.65
  compact-copy:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 400
    lineHeight: 1.5
  table-label:
    fontFamily: "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.66rem"
    fontWeight: 500
    letterSpacing: "0.1em"
  stat-display:
    fontFamily: "PingFang SC, HarmonyOS Sans SC, Microsoft YaHei, system-ui, sans-serif"
    fontSize: "3.4rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
  action-label:
    fontFamily: "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.7rem"
    fontWeight: 500
    letterSpacing: "0.14em"
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.625rem"
    fontWeight: 500
    letterSpacing: "0.18em"
  micro-label:
    fontFamily: "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.56rem"
    fontWeight: 500
    letterSpacing: "0.14em"
rounded:
  xs: "0px"
  sm: "2px"
  md: "2px"
  lg: "2px"
  round: "999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.archive-ink}"
    textColor: "{colors.neutral-paper}"
    rounded: "{rounded.sm}"
    padding: "12px 18px"
  button-primary-hover:
    backgroundColor: "{colors.oxidized-terracotta}"
    textColor: "{colors.archive-ink}"
    rounded: "{rounded.sm}"
    padding: "12px 18px"
  button-ghost:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.archive-ink}"
    rounded: "{rounded.sm}"
    padding: "12px 18px"
  input:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.archive-ink}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
  nav-index:
    backgroundColor: "{colors.archive-ink}"
    textColor: "{colors.neutral-paper}"
    rounded: "{rounded.sm}"
    padding: "16px"
  ledger-card:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.archive-ink}"
    rounded: "{rounded.sm}"
    padding: "24px"
---

# Design System: 双系统信息管理平台

## Overview

**Creative North Star: "The Archive Terminal"**

这是一台可操作的馆藏索引，而不是通用 SaaS 后台。深墨导航承载身份与索引，灰绿纸面承载记录与状态，氧化陶土色只用于当前位置、主要动作和新近记录。布局保持标准 Web 后台习惯：侧边索引、页面标题、统计、表格、表单、弹窗；视觉世界只通过字体、色彩、密度和一个索引标记进入界面。

系统拒绝暖奶油色模板、圆角卡片堆叠和装饰性渐变。它用直线、细规则线、等宽索引号、表格数字和深墨/纸面的强对比建立信任感。移动端不把桌面端缩小，而是把索引栏折叠为横向导航，把表单提升为第一优先级。

**Key Characteristics:**

- 深墨索引栏与灰绿纸面工作区形成固定分工。
- 氧化陶土色只服务当前状态和主要动作。
- 方角、细线、等宽编号和 tabular 数字构成档案台账语言。
- 每个列表项都有可扫描的索引位、状态位与操作位。

## Colors

色彩是克制但有责任的：深墨定义系统边界，纸面定义工作内容，陶土色定义动作与新鲜度，鼠尾草灰承载次要信息。

### Primary

- **氧化陶土** (`#C2653A`)：当前导航标记、主按钮 hover、在线状态、关键编号。

### Secondary

- **深墨** (`#121413`)：导航脊柱、按钮、登录封面、强调统计卡。
- **灰绿纸面** (`#D8DBD3`)：内容区底色，取代默认米白。

### Neutral

- **纸卡白** (`#F0F2EB`)：表单、卡片、弹窗和表格行。
- **石板灰绿** (`#6B746E`)：说明文字、标签与次要信息。
- **档案边线** (`#AAB4AB`)：输入框、表格与分区边界。

**The One Signal Rule.** 氧化陶土色只用于动作、当前位置和真实状态，不用于装饰背景。

## Typography

**Display Font:** PingFang SC / HarmonyOS Sans SC / Microsoft YaHei
**Body Font:** PingFang SC / HarmonyOS Sans SC / Microsoft YaHei
**Label/Mono Font:** IBM Plex Mono

中文系统字体负责标题与正文，拉丁等宽字体只负责编号、状态、字段标签和数字，避免把技术字体当装饰。

### Hierarchy

- **Display** (600, 2rem–2.6rem, 1.08)：页面标题和登录封面主标题。
- **Headline** (600, 1.25rem, 1.2)：分区标题。
- **Body** (400, 0.875rem, 1.65)：说明和内容正文。
- **Label** (500, 0.625rem, 0.18em)：字段标签、状态、索引编号。

**The Numeric Rule.** 所有计数、编号与日期使用等宽字体或 tabular numerals。

## Layout

桌面端采用 `17.5rem` 固定深墨索引栏 + 自适应纸面工作区，内容最大宽度 `72rem`。页面顶部为标题、说明与动作区；中部为统计；下部为表格、列表或表单。移动端索引栏转为横向滚动导航，表单优先于视觉封面。

## Elevation & Depth

系统以边框和底色分层为主，不依赖厚重阴影。只有登录卡、弹窗和主按钮使用有偏移与模糊的阴影，表达真实浮起。

### Shadow Vocabulary

- **panel** (`0 24px 64px rgb(18 20 19 / 0.12)`)：登录与注册表单卡。
- **overlay** (`0 30px 80px rgb(18 20 19 / 0.28)`)：弹窗。
- **action** (`0 10px 24px rgb(18 20 19 / 0.14)`)：主按钮。

**The Flat-By-Default Rule.** 普通工作台面板用 1px 边线和底色分层，只有浮层才有阴影。

## Shapes

所有控件与容器使用 `2px` 微圆角，接近方角。不要使用药丸徽章；状态标签也使用方角矩形或方形索引位。

## Components

### Buttons

- **Shape:** 2px 微圆角或直角。
- **Primary:** 深墨底、纸面字；hover 切换为氧化陶土。
- **Ghost:** 纸卡底、深墨字、档案边线；hover 边框加深。
- **Danger:** 红色文字与淡红底，确认后使用实心红。

### Inputs / Fields

- **Style:** 纸卡底、1px 边线、2px 圆角、44px 触摸高度。
- **Focus:** 陶土色边框、浅色外阴影、背景提亮。
- **Disabled:** 降低不透明度并禁用指针。

### Navigation

- **Style:** 深墨索引栏，编号用等宽字体，当前项带陶土色索引标记。
- **Mobile:** 横向滚动，保留编号和标签，不隐藏当前项。

### Ledger Table

- **Style:** 表头浅色底，行分隔线清晰，数字右对齐并 tabular。
- **State:** hover 只改变行底色，当前用户或重要状态用文字与图标表达，不依赖颜色。

### Dialogs

- **Style:** 纸卡面、深墨边线、大范围阴影、方角。
- **Behavior:** 保留键盘关闭、焦点陷阱、禁用态与错误反馈。

## Do's and Don'ts

### Do:

- **Do** 用深墨与纸面的强对比区分导航和工作区。
- **Do** 用等宽编号、日期和数字建立台账感。
- **Do** 在移动端优先保证表单、导航和订阅链接可操作。

### Don't:

- **Don't** 使用米白/奶油色默认后台模板。
- **Don't** 使用大圆角卡片堆叠和药丸徽章。
- **Don't** 把陶土色铺成大面积背景；它是动作和状态色。
- **Don't** 用装饰性渐变、玻璃拟态或假材质替代清晰的信息层级。
