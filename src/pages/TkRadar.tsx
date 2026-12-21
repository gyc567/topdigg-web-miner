/**
 * TK bestseller radar (/tk-radar). Numbers come from tk-radar.json;
 * chrome + editorial copy come from the tkRadar i18n namespace.
 */
import { Trans, useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";
import { ChampionCards } from "@/components/tk-radar/ChampionCards";
import { ChartPanels } from "@/components/tk-radar/ChartPanels";
import { SkillBlock, ScriptBlocks } from "@/components/tk-radar/CopyBlocks";
import { asAngles, asStringList, splitReason } from "@/components/tk-radar/radar-i18n";
import { formatCount, radarFreshness, tkRadarData } from "@/lib/tk-radar";

const data = tkRadarData;

function SectionHeading({ no, title }: { no: string; title: string }) {
  return (
    <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold">
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-600 text-sm text-white">
        {no}
      </span>
      {title}
    </h2>
  );
}

const TkRadar = () => {
  const { t } = useTranslation("tkRadar");
  const dailyUnits = Math.round(data.top_sellers.deviantly_by_daily_units.units_per_day);
  const freshness = radarFreshness(data);
  const days = data.sources.deviantly_window.days;
  const nav = [
    { href: "#champion", label: t("navChampion") },
    { href: "#charts", label: t("navCharts") },
    { href: "#why", label: t("navWhy") },
    { href: "#themes", label: t("navThemes") },
    { href: "#insights", label: t("navInsights") },
    { href: "#skill", label: t("navSkill") },
    { href: "#scripts", label: t("navScripts") },
  ];
  const reasons = asStringList(t("reasons", { returnObjects: true }), data.reasons);
  const lessons = asStringList(t("lessons", { returnObjects: true }), data.lessons);
  const caveats = asStringList(t("caveats", { returnObjects: true }), data.caveats);
  const angles = asAngles(t("angles", { returnObjects: true }), data.copyable_angles);

  return (
    <>
      <SEO
        title={t("seoTitle", { date: data.date })}
        description={t("seoDesc", {
          tiktok: data.top_sellers.tiktok_by_sold.sold_raw,
          daily: formatCount(dailyUnits),
        })}
        type="website"
        path="/tk-radar"
        breadcrumbs={[
          { name: "Home", url: "https://www.topdigg.com/" },
          { name: t("crumb"), url: "https://www.topdigg.com/tk-radar" },
        ]}
      />

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 font-medium text-white dark:bg-slate-700">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              {freshness.date} · {freshness.isBaseline ? t("badgeBaseline") : t("badgeDaily")}
            </span>
            <span>{t("sourceLine", { days })}</span>
          </div>

          {freshness.isStale && (
            <p className="mb-6 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
              {t("staleBanner", { date: freshness.date, days: freshness.daysBehind })}
            </p>
          )}

          <header className="mb-8">
            <h1 className="mb-4 text-4xl font-extrabold leading-tight">
              {freshness.isStale ? t("h1Stale", { days: freshness.daysBehind }) : t("h1Today")}
            </h1>
            <p className="text-lg leading-relaxed text-muted-foreground">
              <Trans
                ns="tkRadar"
                i18nKey="intro"
                values={{
                  tiktokName: "Toplux",
                  sold: data.top_sellers.tiktok_by_sold.sold_raw,
                  dvName: data.top_sellers.deviantly_by_daily_units.name
                    .split(" ")
                    .slice(0, 3)
                    .join(" "),
                  daily: formatCount(dailyUnits),
                }}
                components={{ strong: <strong className="text-foreground" /> }}
              />
            </p>
          </header>

          <nav className="mb-10 flex flex-wrap gap-2" aria-label={t("pageNav")}>
            {nav.map((item) => (
              <a key={item.href} href={item.href} className="rounded-full border px-3 py-1.5 text-sm transition-colors hover:bg-muted">
                {item.label}
              </a>
            ))}
          </nav>

          <section id="champion" className="mb-12 scroll-mt-24">
            <SectionHeading no="1" title={t("sectionChampion")} />
            <ChampionCards data={data} />
          </section>

          <section id="charts" className="mb-12 scroll-mt-24">
            <SectionHeading no={t("chartNo")} title={t("sectionCharts")} />
            <ChartPanels data={data} />
          </section>

          <section id="why" className="mb-12 scroll-mt-24">
            <SectionHeading no="2" title={t("sectionWhy")} />
            <p className="mb-4 text-sm text-muted-foreground">{t("reasonsNote")}</p>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reasons.map((reason) => {
                const [title, body] = splitReason(reason);
                return (
                  <article key={title} className="rounded-xl border bg-card p-5">
                    <h3 className="mb-2 font-bold">{title}</h3>
                    {body ? <p className="text-sm leading-relaxed text-muted-foreground">{body}</p> : null}
                  </article>
                );
              })}
            </div>
          </section>

          <section id="themes" className="mb-12 scroll-mt-24">
            <SectionHeading no="3" title={t("sectionThemes")} />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {angles.map((angle) => (
                <article key={angle.title} className="rounded-xl border bg-card p-5">
                  <h3 className="mb-2 font-bold">{angle.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{angle.desc}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="insights" className="mb-12 scroll-mt-24">
            <SectionHeading no="4" title={t("sectionInsights")} />
            <ol className="space-y-3">
              {lessons.map((lesson, i) => (
                <li key={lesson} className="flex gap-3 rounded-xl border bg-card p-4">
                  <span className="text-2xl font-extrabold leading-none text-green-600">{i + 1}</span>
                  <p className="leading-relaxed">{lesson}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="skill" className="mb-12 scroll-mt-24">
            <SectionHeading no="5" title={t("sectionSkill")} />
            <SkillBlock data={data} />
          </section>

          <section id="scripts" className="mb-12 scroll-mt-24">
            <SectionHeading no="6" title={t("sectionScripts")} />
            <p className="mb-4 text-sm text-muted-foreground">{t("scriptsHint")}</p>
            <ScriptBlocks data={data} />
          </section>

          <footer className="rounded-xl border bg-muted/50 p-5 text-sm leading-relaxed text-muted-foreground">
            <h2 className="mb-2 font-bold text-foreground">{t("footerTitle", { date: data.date })}</h2>
            {caveats.map((c) => (
              <p key={c} className="mb-2">{c}</p>
            ))}
            <p className="mb-2">{t("footerBaselineNote")}</p>
            <p>
              {t("footerSources")}
              <a className="text-primary hover:underline" href={data.sources.tiktok_ranking_url} target="_blank" rel="noopener noreferrer">{t("tiktokSource")}</a>
              {" + "}
              <a className="text-primary hover:underline" href={data.sources.deviantly_url} target="_blank" rel="noopener noreferrer">{t("deviantlySource")}</a>
              {t("footerWindow", { days, start: data.sources.deviantly_window.start, end: data.sources.deviantly_window.end })}
            </p>
          </footer>
        </div>
      </div>
    </>
  );
};

export default TkRadar;
