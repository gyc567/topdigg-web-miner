import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { adsenseAdsTxtPlugin } from "./src/components/ads/adsTxtPlugin";
import {
  formatBuildId,
  readGitSha,
  writeBuildMeta,
} from "./scripts/lib/build-id.mjs";

// ---------------------------------------------------------------------------
// Build id — 本次构建的唯一标识。
//
// 三处必须一致：注入前端的 __BUILD_ID__（错误上报的 release 字段）、
// dist/build-meta.json（构建后脚本读它）、private-sourcemap/<buildId>/（私有 map 目录）。
// 模块级缓存保证同一次 vite 进程里只有一个值。
// ---------------------------------------------------------------------------
let cachedBuildId: string | null = null;
function getBuildId(): string {
  if (!cachedBuildId) {
    cachedBuildId = formatBuildId({ sha: readGitSha(__dirname) });
  }
  return cachedBuildId;
}

/**
 * 把 build id 写进 dist/build-meta.json。
 *
 * 为什么放在 closeBundle：那时 dist 已写完，但 scripts/extract-private-sourcemap.mjs
 * 还没跑（它是独立的 npm script），所以 build-meta.json 一定先于它存在。
 */
function buildMetaPlugin(buildId: string) {
  return {
    name: "topdigg:build-meta",
    apply: "build" as const,
    closeBundle() {
      const { buildId: written } = writeBuildMeta({
        root: __dirname,
        distDir: path.resolve(__dirname, "dist"),
        buildId,
      });
      console.log(`[build-meta] ${written}`);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Only the AdSense publisher id. Do not load the rest of the env here.
  const adsenseEnv = loadEnv(mode, process.cwd(), "VITE_ADSENSE_");
  return ({
  server: {
    host: "::",
    port: 8080,
    allowedHosts: [
      'both-gauntlet-acronym.ngrok-free.dev',  // 开发 tunnel
      'topdigg.com',                           // 你的生产域名
      'www.topdigg.com',
    ],
    proxy: {
      // Dodo Payments checkout session API — see scripts/dev-dodo-api.mjs
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: false,
      },
    },
    headers: {
      // Dev-server CSP. Production (vercel.json) sends no CSP, so the Dodo
      // overlay is unaffected there. frame-ancestors controls who may embed
      // *this* page; the overlay embedding Dodo is governed by frame-src.
      'Content-Security-Policy': "frame-ancestors 'self' https://checkout.dodopayments.com https://test.checkout.dodopayments.com",
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    adsenseAdsTxtPlugin(adsenseEnv.VITE_ADSENSE_CLIENT_ID ?? ""),
    buildMetaPlugin(getBuildId()),
  ].filter(Boolean),
  define: {
    // 编译期内联，零请求；错误上报用它填 release 字段
    __BUILD_ID__: JSON.stringify(getBuildId()),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  publicDir: "public",
  assetsInclude: ["**/*.md"],
  build: {
    // ---- 性能优化核心 ----
    // target: 'esnext' 让 rollup 使用最高效的代码生成，输出更小的 bundle
    target: 'esnext',
    // minify: 'esbuild' 比 terser 快 20x，压缩率接近，CI 构建时间大幅缩短
    minify: 'esbuild',
    // sourcemap: 'hidden' — 生成 .map，但**不**在产物里写 sourceMappingURL 注释，
    // 所以浏览器不会去加载它。
    //
    // 之前是 `false`（完全不生成），代价是生产 stack 只有压缩行号
    // （at fn (assets/index-a1b2.js:120:33)），Agent 定位不到源码，
    // 「错误上报给 Agent 修」的闭环断在最后一步。
    //
    // 现在：构建时生成 → scripts/extract-private-sourcemap.mjs 把 .map 抽到
    // private-sourcemap/<buildId>/（不部署）→ dist 里没有 map，公开 CDN 上不暴露源码。
    // 该脚本带泄漏审计，一旦有 map 残留或 sourceMappingURL 注释，构建直接失败。
    // 口径见 docs/cold-start-optimization-plan.md §3.6。
    sourcemap: 'hidden',
    // cssCodeSplit: true 按路由拆分 CSS，减少首屏 CSS 体积
    cssCodeSplit: true,
    // 关闭 manifest 生成（Vercel 不需要）
    manifest: false,
    // ---- manualChunks: 拆 vendor 让主 bundle 更瘦 ----
    // 主 entry 不再抱着 react/i18n/lucide/json-data 全部,
    // 浏览器可并发请求更小的多个 chunk, LCP/TBT 改善,
    // 直接影响 Google Page Experience ranking.
    rollupOptions: {
      output: {
        // 固定 hash 在文件名中，确保持久缓存生效
        // 同时进一步细化 chunk 拆分，让首屏只加载必要的 JS
        manualChunks: (id) => {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("react-router") || id.includes("react-helmet-async")) return "vendor-react";
          if (id.includes("i18next") || id.includes("react-i18next")) return "vendor-i18n";
          if (id.includes("lucide-react")) return "vendor-icons";
          if (id.includes("@supabase")) return "vendor-supabase";
          // marked/mermaid/dompurify 这些只在文章页用到，拆出去减少首屏体积
          if (id.includes("marked") || id.includes("dompurify") || id.includes("mermaid")) return "vendor-parser";
          return "vendor-misc";
        },
      },
    },
    // 将巨大 JSON 数据 (ai-daily 1.1MB / blog 558KB) 切成独立 chunk,
    // index entry 不再依赖它们 — 它们只在路由级用 dynamic import 加载.
    chunkSizeWarningLimit: 1500,
  },
});
});
