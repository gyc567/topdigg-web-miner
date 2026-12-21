import { useTranslation } from "react-i18next";
import { CopyButton } from "./CopyButton";
import { asStringList } from "./radar-i18n";
import { buildScriptCopyText, type TkRadarData } from "@/lib/tk-radar";

/** Skill markdown block with localized copy button. */
export function SkillBlock({ data }: { data: TkRadarData }) {
  const { t } = useTranslation("tkRadar");
  const skill = t("skillMd");
  const text = skill && !skill.startsWith("skillMd") ? skill.trim() : data.replicate_skill_md.trim();
  return (
    <section className="rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
        <div>
          <h3 className="font-bold">tk-viral-replicate</h3>
          <p className="text-sm text-muted-foreground">{t("copy.skillSubtitle")}</p>
        </div>
        <CopyButton text={text} label={t("copy.copySkill")} />
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed">{text}</pre>
    </section>
  );
}

/** Script cards: copy English voiceover only; shot notes are localized. */
export function ScriptBlocks({ data }: { data: TkRadarData }) {
  const { t } = useTranslation("tkRadar");
  const shotNotes = asStringList(t("shotNotes", { returnObjects: true }), []);
  return (
    <div className="space-y-6">
      {data.scripts.map((script, i) => (
        <section key={script.product} className="rounded-xl border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4">
            <div>
              <h3 className="font-bold">
                {t("copy.scriptTitle", { n: i + 1, product: script.product, angle: script.angle })}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t("copy.aboutSeconds", { sec: script.duration_sec })}
              </p>
            </div>
            <CopyButton text={buildScriptCopyText(script)} label={t("copy.copyScript")} />
          </div>
          <div className="space-y-3 p-4">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("copy.voiceover")}
              </p>
              <p className="leading-relaxed">{script.script_en}</p>
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("copy.shotNotes")}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {shotNotes[i] || script.shot_notes_cn}
              </p>
            </div>
            {script.product.includes("Magnesium") || /补剂|サプリ|TPCN|magnesium/i.test(script.product) ? (
              <p className="rounded-lg bg-muted/60 p-3 text-sm">{t("copy.medical")}</p>
            ) : null}
          </div>
        </section>
      ))}
    </div>
  );
}
