/**
 * Build id — 本次前端构建的唯一标识。
 *
 * 由 vite.config.ts 的 `define.__BUILD_ID__` 在编译期内联（零请求、零延迟）。
 * 它的用途：错误上报的 `release` 字段 —— 后台据此判断「这个错是哪个版本引入的」，
 * Agent 反查源码时也据此找到对应那次构建的私有 sourcemap。
 *
 * 开发模式（vite dev）没有 define 注入，落到 "dev"。
 */

const injectedBuildId = typeof __BUILD_ID__ === "string" ? __BUILD_ID__ : "";

export const BUILD_ID = injectedBuildId || "dev";

/** 是否为开发模式构建（dev 时没有真实 build id）。 */
export const IS_DEV_BUILD = BUILD_ID === "dev";
