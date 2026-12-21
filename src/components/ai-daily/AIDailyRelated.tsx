import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { normalizeLang, localizeText } from "@/lib/locale";
import { aiDailyDataSource } from "@/lib/ai-daily-data";
import type { AIDailyMeta } from "@/lib/ai-daily-data";

export function AIDailyRelated({ currentSlug, tags }: { currentSlug: string; tags: string[] }) {
  const { t, i18n } = useTranslation();
  const currentLocale = normalizeLang(i18n.language);
  const [allReports, setAllReports] = useState<AIDailyMeta[]>([]);

  useEffect(() => {
    aiDailyDataSource.getReportsLocalized(currentLocale).then(setAllReports);
  }, [currentLocale]);

  const related = useMemo(() => {
    return allReports
      .filter((r) => r.slug !== currentSlug && r.tags.some((tag) => tags.includes(tag)))
      .sort((a, b) => {
        const aMatch = a.tags.filter((tag) => tags.includes(tag)).length;
        const bMatch = b.tags.filter((tag) => tags.includes(tag)).length;
        return bMatch - aMatch;
      })
      .slice(0, 3);
  }, [allReports, currentSlug, tags]);

  if (related.length === 0) return null;

  return (
    <section className="border-t mt-12 pt-8">
      <h2 className="text-xl font-semibold mb-4">{t("aiDaily.related", "More AI Daily")}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {related.map((report) => (
          <Link
            key={report.slug}
            to={`/ai-daily/${report.slug}`}
            className="block rounded-lg border p-4 hover:shadow-sm transition-shadow"
          >
            <h3 className="font-medium text-sm line-clamp-2 hover:text-[hsl(28_55%_28%)] transition-colors">
              {localizeText(report.title, currentLocale)}
            </h3>
            <time className="text-xs text-muted-foreground mt-2 block">{report.date}</time>
          </Link>
        ))}
      </div>
    </section>
  );
}
