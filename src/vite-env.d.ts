/// <reference types="vite/client" />

/** Build id — 由 vite.config.ts 在编译期内联（见 scripts/lib/build-id.mjs）。 */
declare const __BUILD_ID__: string;

declare module '*.md' {
  const content: string
  export default content
  export const metadata: {
    title?: string
    description?: string
    date?: string
    author?: string
    tags?: string[]
    // Vite returns arbitrary frontmatter fields; using `unknown` forces callers
    // to narrow before reading. Index signature required by the markdown loader.
    [key: string]: unknown
  }
}
