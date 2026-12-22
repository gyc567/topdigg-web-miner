import { localizeText, type SupportedLocale } from "@/lib/locale";
import { localizeTag } from "@/lib/money-lab-labels";
import type { MoneyLabMeta } from "@/lib/money-lab-data";

export const MONEY_LAB_PAGE_SIZE = 12;
export const MONEY_LAB_CATEGORY_ALL = "all";
export const MONEY_LAB_CATEGORY_ORDER = [
  "commerce",
  "skill",
  "tools",
  "payment",
  "info",
  "method",
  "review",
];

export function moneyLabMatchesQuery(post: MoneyLabMeta, query: string): boolean {
  const q = query.toLowerCase();
  return (
    localizeText(post.title, "zh-Hans").toLowerCase().includes(q) ||
    localizeText(post.title, "en").toLowerCase().includes(q) ||
    localizeText(post.description, "zh-Hans").toLowerCase().includes(q) ||
    localizeText(post.description, "en").toLowerCase().includes(q) ||
    post.tags.some((tag) => tag.toLowerCase().includes(q) || localizeTag(tag, "zh-Hans").toLowerCase().includes(q))
  );
}

export function localizeMoneyLabField(
  value: MoneyLabMeta["title"],
  locale: SupportedLocale,
): string {
  return localizeText(value, locale);
}
