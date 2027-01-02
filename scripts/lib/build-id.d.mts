export declare const BUILD_META_FILE: string;
export declare const PRIVATE_SOURCEMAP_DIR: string;

export declare function formatBuildId(opts?: {
  sha?: string | null;
  timestamp?: number | string | Date;
}): string;

export declare function parseBuildId(
  id: unknown,
): { sha: string; timestamp: string } | null;

export declare function readGitSha(root: string): string | null;

export declare function writeBuildMeta(opts?: {
  root: string;
  distDir: string;
  buildId?: string;
  sha?: string | null;
  timestamp?: number;
}): { buildId: string; meta: Record<string, unknown> };

export declare function readBuildMeta(distDir: string): {
  buildId: string;
  meta: Record<string, unknown>;
};
