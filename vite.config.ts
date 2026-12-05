import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";

const SOURCE_LOCATION_PLUGIN_CANDIDATES = [
  process.env.MEOO_SOURCE_LOCATION_PLUGIN_PATH,
  "/app/sdk/lib/src/plugins/source-location-babel.js",
  resolve(process.cwd(), "node_modules/@ali/oneday-agent-sdk/lib/src/plugins/source-location-babel.js"),
].filter(Boolean) as string[];

const SOURCE_LOCATION_PLUGIN_PATH = SOURCE_LOCATION_PLUGIN_CANDIDATES.find((path) => existsSync(path));
const PROJECT_ROOT = fileURLToPath(new URL(".", import.meta.url));
const normalizeWatchPath = (filePath: string) => filePath.replace(/\\/g, "/");
const TMP_DIRECTORY = normalizeWatchPath(resolve(PROJECT_ROOT, "tmp"));

/**
 * React + Vite 构建配置
 *
 * 硬约束：
 * - dev server 必须监听 3015 + strictPort（沙箱只开放一个代理端口）
 * - outDir 'dist' / assetsDir 'assets' — 归一化产物目录
 */
export default defineConfig({
  // GitHub Pages 部署在 /<repo>/ 子路径下；本地开发保持根路径。
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [
    {
      name: "meoo-require-real-homepage",
      apply: "build",
      buildStart() {
        const homepage = resolve(PROJECT_ROOT, "src/routes/index.tsx");
        if (existsSync(homepage) && readFileSync(homepage, "utf8").includes("data-meoo-blank-placeholder")) {
          this.error("[MEOO_DEFAULT_HOMEPAGE_NOT_REPLACED] src/routes/index.tsx 仍为默认占位首页，业务页面尚未接入。主 Agent 必须替换首页并装配业务组件，然后重新构建；不能只删除占位标记。");
        }
      },
    },
    tailwindcss(),
    TanStackRouterVite(),
    viteReact({
      babel: {
        plugins: SOURCE_LOCATION_PLUGIN_PATH
          ? [[SOURCE_LOCATION_PLUGIN_PATH, { projectRoot: process.cwd() }]]
          : [],
      },
    }),
    tsConfigPaths(),
  ],
  optimizeDeps: {
    entries: ["index.html", "src/main.tsx"],
    // 显式预构建首屏真实依赖，避免 dev 冷启动时边请求边发现依赖、反复重新优化。
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "@tanstack/react-router",
      "@tanstack/react-query",
      "@supabase/supabase-js",
      "next-themes",
      "lucide-react",
      "class-variance-authority",
      "clsx",
      "tailwind-merge",
      "@radix-ui/react-dialog",
      "@radix-ui/react-alert-dialog",
      "@radix-ui/react-slot",
    ],
  },
  server: {
    host: "0.0.0.0",
    port: 3015,
    strictPort: true,
    allowedHosts: true,
    // 沙箱预览关闭 WebSocket 和 HMR，避免 iframe 下整页 reload 放大 transform error。
    ws: false,
    hmr: false,
    // tmp 是下载/解压等临时工作区，默认不参与递归监听；public 仍保持监听，
    // 以支持运行期间新增、修改和删除静态资源。
    watch: {
      ignored: (filePath) => {
        const normalizedPath = normalizeWatchPath(filePath);
        return normalizedPath === TMP_DIRECTORY
          || normalizedPath.startsWith(`${TMP_DIRECTORY}/`);
      },
    },
  },
  build: {
    outDir: "dist",
    assetsDir: "assets",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
        // 框架与 supabase 拆成稳定 vendor：业务代码改动不会让用户重新下载基础库。
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("node_modules/react/") || id.includes("node_modules/react-dom/")) return "vendor-react";
          if (id.includes("@tanstack/")) return "vendor-router";
          if (id.includes("@supabase/")) return "vendor-supabase";
          if (id.includes("@radix-ui/")) return "vendor-radix";
          if (id.includes("lucide-react")) return "vendor-icons";
        },
      },
    },
  },
});
