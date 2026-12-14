/**
 * TK 爆款雷达日报页（/tk-radar）。
 *
 * 每日更新：把新生成的 tk-radar.json 拷到 src/lib/tk-radar.json（覆盖）后重新部署即可，
 * 不用改组件代码。页面数字全部来自 JSON，不硬编码。
 */
import { SEO } from "@/components/SEO";
import { ChampionCards } from "@/components/tk-radar/ChampionCards";
import { ChartPanels } from "@/components/tk-radar/ChartPanels";
import { SkillBlock, ScriptBlocks } from "@/components/tk-radar/CopyBlocks";
import { formatCount, radarFreshness, tkRadarData } from "@/lib/tk-radar";

const data = tkRadarData;

const NAV = [
  { href: "#champion", label: "① 最畅销" },
  { href: "#charts", label: "图表" },
  { href: "#why", label: "② 为什么火" },
  { href: "#themes", label: "③ 可复制题材" },
  { href: "#insights", label: "④ 启发" },
  { href: "#skill", label: "⑤ 一键 Skill" },
  { href: "#scripts", label: "⑥ 一键文案" },
];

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

/** 原因文案以第一个中文冒号分标题与正文；没有冒号时整句当标题。 */
function splitReason(reason: string): [string, string] {
  const idx = reason.indexOf("：");
  return idx >= 0 ? [reason.slice(0, idx), reason.slice(idx + 1)] : [reason, ""];
}

const TkRadar = () => {
  const dailyUnits = Math.round(data.top_sellers.deviantly_by_daily_units.units_per_day);
  const freshness = radarFreshness(data);
  return (
    <>
      <SEO
        title={`TK 爆款雷达（${data.date}）`}
        description={`TikTok Shop 美国店今日最畅销：Toplux 镁 ${data.top_sellers.tiktok_by_sold.sold_raw}，medicube 精华 28 天日均 ${formatCount(dailyUnits)} 件。榜单、原因、可复制题材与一键文案。`}
        type="website"
        path="/tk-radar"
        breadcrumbs={[
          { name: "Home", url: "https://www.topdigg.com/" },
          { name: "TK 爆款雷达", url: "https://www.topdigg.com/tk-radar" },
        ]}
      />

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 font-medium text-white dark:bg-slate-700">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              {freshness.date} · {freshness.isBaseline ? "首日基线" : "每日更新"}
            </span>
            <span>TikTok Shop 美国畅销榜 + Deviantly Track（28 天）</span>
          </div>

          {freshness.isStale && (
            <p className="mb-6 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
              本页数据为 {freshness.date} 的快照（距今 {freshness.daysBehind} 天），每日 07:00 自动更新；
              若日期未滚动，说明数据链路未同步。
            </p>
          )}

          <header className="mb-8">
            <h1 className="mb-4 text-4xl font-extrabold leading-tight">
              {freshness.isStale ? `${freshness.daysBehind} 天前的美国店，什么卖得最疯？` : "今天美国店，什么卖得最疯？"}
            </h1>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Toplux 镁以 <strong className="text-foreground">{data.top_sellers.tiktok_by_sold.sold_raw}</strong> 领跑榜单显示销量，
              medicube 精华 28 天日均 <strong className="text-foreground">{formatCount(dailyUnits)} 件</strong> 才是真正的速度冠军。
              下面是：谁最畅销 → 为什么火 → 我们能复制什么 → 一键文案。
            </p>
          </header>

          <nav className="mb-10 flex flex-wrap gap-2" aria-label="本页导航">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full border px-3 py-1.5 text-sm transition-colors hover:bg-muted"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <section id="champion" className="mb-12 scroll-mt-24">
            <SectionHeading no="1" title="哪个是最畅销的？" />
            <ChampionCards data={data} />
          </section>

          <section id="charts" className="mb-12 scroll-mt-24">
            <SectionHeading no="图" title="榜单长什么样" />
            <ChartPanels data={data} />
          </section>

          <section id="why" className="mb-12 scroll-mt-24">
            <SectionHeading no="2" title="它爆火的原因大概是什么？" />
            <p className="mb-4 text-sm text-muted-foreground">{data.reasons_note}</p>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.reasons.map((reason) => {
                const [title, body] = splitReason(reason);
                return (
                  <article key={title} className="rounded-xl border bg-card p-5">
                    <h3 className="mb-2 font-bold">{title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
                  </article>
                );
              })}
            </div>
          </section>

          <section id="themes" className="mb-12 scroll-mt-24">
            <SectionHeading no="3" title="我们能够复制的是什么题材？" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.copyable_angles.map((angle) => (
                <article key={angle.title} className="rounded-xl border bg-card p-5">
                  <h3 className="mb-2 font-bold">{angle.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{angle.desc}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="insights" className="mb-12 scroll-mt-24">
            <SectionHeading no="4" title="给我们的启发" />
            <ol className="space-y-3">
              {data.lessons.map((lesson, i) => (
                <li key={lesson} className="flex gap-3 rounded-xl border bg-card p-4">
                  <span className="text-2xl font-extrabold leading-none text-green-600">{i + 1}</span>
                  <p className="leading-relaxed">{lesson}</p>
                </li>
              ))}
            </ol>
          </section>

          <section id="skill" className="mb-12 scroll-mt-24">
            <SectionHeading no="5" title="一键复制的 Skill" />
            <SkillBlock data={data} />
          </section>

          <section id="scripts" className="mb-12 scroll-mt-24">
            <SectionHeading no="6" title="一键复制的文案" />
            <p className="mb-4 text-sm text-muted-foreground">英文口播保留英文原文，点击复制只复制英文口播。</p>
            <ScriptBlocks data={data} />
          </section>

          <footer className="rounded-xl border bg-muted/50 p-5 text-sm leading-relaxed text-muted-foreground">
            <h2 className="mb-2 font-bold text-foreground">数据口径与来源（{data.date}）</h2>
            {data.caveats.map((c) => (
              <p key={c} className="mb-2">{c}</p>
            ))}
            <p className="mb-2">今日是首日基线，没有昨日对比；新上榜 / 掉榜 / 排名变化从 2026-12-12 起才有。</p>
            <p>
              来源：
              <a className="text-primary hover:underline" href={data.sources.tiktok_ranking_url} target="_blank" rel="noopener noreferrer">TikTok Shop 美国畅销榜</a>
              {" + "}
              <a className="text-primary hover:underline" href={data.sources.deviantly_url} target="_blank" rel="noopener noreferrer">Deviantly Track</a>
              （28 天窗口 {data.sources.deviantly_window.start} 至 {data.sources.deviantly_window.end}；数据滞后约 1 天；Deviantly 收入为销量 × 标价的估算值）。
            </p>
          </footer>
        </div>
      </div>
    </>
  );
};

export default TkRadar;
