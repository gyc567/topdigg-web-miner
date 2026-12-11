import { CopyButton } from "./CopyButton";
import { buildScriptCopyText, buildSkillCopyText, type TkRadarData } from "@/lib/tk-radar";

/** Skill 全文复制块。 */
export function SkillBlock({ data }: { data: TkRadarData }) {
  return (
    <section className="rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
        <div>
          <h3 className="font-bold">tk-viral-replicate</h3>
          <p className="text-sm text-muted-foreground">TikTok Shop 美国店爆款复刻 · Markdown 全文</p>
        </div>
        <CopyButton text={buildSkillCopyText(data)} label="一键复制 Skill" />
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed">{data.replicate_skill_md.trim()}</pre>
    </section>
  );
}

/**
 * 3 条英文口播脚本复制块。脚本复制只复制英文口播；中文拍摄提示仅展示。
 * 镁补充剂脚本下方附非医疗建议声明。
 */
export function ScriptBlocks({ data }: { data: TkRadarData }) {
  return (
    <div className="space-y-6">
      {data.scripts.map((script, i) => (
        <section key={script.product} className="rounded-xl border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
            <div>
              <h3 className="font-bold">
                脚本 {i + 1}：{script.product} — {script.angle}
              </h3>
              <p className="text-sm text-muted-foreground">约 {script.duration_sec} 秒</p>
            </div>
            <CopyButton text={buildScriptCopyText(script)} label="复制这条文案" />
          </div>
          <div className="space-y-3 p-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">英文口播</p>
              <p className="leading-relaxed">{script.script_en}</p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">中文拍摄提示</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{script.shot_notes_cn}</p>
            </div>
            {script.product.includes("Magnesium") && (
              <p className="rounded-lg bg-muted/60 p-3 text-sm">
                非医疗建议：以上口播按个人体验表述，不构成医疗建议；不承诺疗效。
              </p>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
