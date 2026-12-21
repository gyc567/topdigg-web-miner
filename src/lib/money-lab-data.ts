/**
 * MoneyLabDataSource
 *   money-lab-meta-{locale}.json  → list metadata
 *   money-lab-meta.json           → slug lookups
 *   /api/content/money-lab/:slug  → gated full content
 */
import type { MoneyLabPost } from "@/config/site";
import type { SupportedLocale } from "@/lib/locale";
import metaDataAll from "./money-lab-meta.json";

export type MoneyLabMeta = Omit<MoneyLabPost, "content">;

const localeMetaModules = {
  "zh-Hans": () => import("./money-lab-meta-zh-Hans.json"),
  "zh-Hant": () => import("./money-lab-meta-zh-Hant.json"),
  en: () => import("./money-lab-meta-en.json"),
  ja: () => import("./money-lab-meta-ja.json"),
  vi: () => import("./money-lab-meta-vi.json"),
} as const;

export class MoneyLabDataSource {
  private static _instance: MoneyLabDataSource;
  private _posts: MoneyLabMeta[];

  private constructor() {
    this._posts = (metaDataAll.posts as MoneyLabMeta[]) ?? [];
  }

  public static getInstance(): MoneyLabDataSource {
    if (!MoneyLabDataSource._instance) {
      MoneyLabDataSource._instance = new MoneyLabDataSource();
    }
    return MoneyLabDataSource._instance;
  }

  getPosts(): MoneyLabMeta[] {
    return this._posts;
  }

  async getPostsLocalized(locale: SupportedLocale): Promise<MoneyLabMeta[]> {
    const loader = localeMetaModules[locale] ?? localeMetaModules["zh-Hans"];
    const module = await loader();
    return (module.default.posts as MoneyLabMeta[]) ?? [];
  }

  getPostBySlug(slug: string): MoneyLabMeta | undefined {
    return this._posts.find((p) => p.slug === slug);
  }

  async getPostWithContent(slug: string): Promise<MoneyLabPost | undefined> {
    if (!this.getPostBySlug(slug)) return undefined;
    try {
      const res = await fetch(`/api/content/money-lab/${encodeURIComponent(slug)}`);
      if (!res.ok) return undefined;
      return (await res.json()) as MoneyLabPost;
    } catch {
      return undefined;
    }
  }
}

export const moneyLabDataSource = MoneyLabDataSource.getInstance();
