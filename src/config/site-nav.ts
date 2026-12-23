import type { NavLink } from "@/config/site";

/** Content columns stay in the header; everything else is a tool. */
export const CONTENT_NAV_HREFS = [
  "/ai-daily",
  "/ai-products",
  "/blog",
  "/workflows",
  "/tk-radar",
  "/twitter",
  "/money-lab",
  "/finance-daily",
] as const;

const contentHrefSet = new Set<string>(CONTENT_NAV_HREFS);

export function splitSiteNav(main: NavLink[], mySites: NavLink[]) {
  const content = main.filter((item) => contentHrefSet.has(item.href));
  const tools = [
    ...main.filter((item) => !contentHrefSet.has(item.href)),
    ...mySites,
  ];
  return { content, tools };
}
