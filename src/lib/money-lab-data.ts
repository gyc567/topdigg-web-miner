/**
 * MoneyLabDataSource
 *   money-lab-teaser/{slug}.json     → one public detail teaser
 *   GET /api/content/money-lab       → gated catalog
 *   GET /api/content/money-lab/:slug → gated full content
 */
import type { MoneyLabPost } from "@/config/site";

export type MoneyLabMeta = Omit<MoneyLabPost, "content">;

const teaserModules = import.meta.glob<{ default: MoneyLabMeta }>("./money-lab-teaser/*.json");

export class MoneyLabDataSource {
  private static _instance: MoneyLabDataSource;

  public static getInstance(): MoneyLabDataSource {
    if (!MoneyLabDataSource._instance) {
      MoneyLabDataSource._instance = new MoneyLabDataSource();
    }
    return MoneyLabDataSource._instance;
  }

  async getPostTeaser(slug: string): Promise<MoneyLabMeta | undefined> {
    const loader = teaserModules[`./money-lab-teaser/${slug}.json`];
    if (!loader) return undefined;
    const module = await loader();
    return module.default;
  }

  async getCatalog(): Promise<MoneyLabMeta[] | undefined> {
    try {
      const res = await fetch("/api/content/money-lab", { credentials: "include" });
      if (!res.ok) return undefined;
      const payload = (await res.json()) as { posts?: MoneyLabMeta[] };
      return payload.posts ?? [];
    } catch {
      return undefined;
    }
  }

  async getPostWithContent(slug: string): Promise<MoneyLabPost | undefined> {
    try {
      const res = await fetch(`/api/content/money-lab/${encodeURIComponent(slug)}`, {
        credentials: "include",
      });
      if (!res.ok) return undefined;
      return (await res.json()) as MoneyLabPost;
    } catch {
      return undefined;
    }
  }
}

export const moneyLabDataSource = MoneyLabDataSource.getInstance();
