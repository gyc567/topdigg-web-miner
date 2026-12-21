import { useTranslation } from "react-i18next";
import type { DonutSegment } from "@/lib/tk-radar";

type CategoryDonutProps = {
  segments: DonutSegment[];
};

const R = 64;
const SIZE = 168;
const CENTER = SIZE / 2;

/** Hand-rolled SVG donut; beauty share shown in the center. */
export function CategoryDonut({ segments }: CategoryDonutProps) {
  const { t } = useTranslation("tkRadar");
  const beauty = segments.find((s) => s.niche === "beauty");
  const pct = beauty ? Math.round(beauty.pct) : 0;
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={t("charts.donutAria", { pct })}
        className="shrink-0 -rotate-90"
      >
        <circle cx={CENTER} cy={CENTER} r={R} fill="none" strokeWidth="28" style={{ stroke: "hsl(var(--muted))" }} />
        {segments.map((seg) => (
          <circle
            key={seg.niche}
            cx={CENTER}
            cy={CENTER}
            r={R}
            fill="none"
            stroke={seg.color}
            strokeWidth="28"
            strokeDasharray={seg.dash}
            strokeDashoffset={seg.offset}
          />
        ))}
      </svg>
      <div className="w-full flex-1 space-y-2">
        <div className="text-center sm:text-left">
          <span className="text-3xl font-extrabold tabular-nums">{pct}%</span>
          <span className="ml-1 text-sm text-muted-foreground">{t("charts.beautyShare")}</span>
        </div>
        <ul className="space-y-1.5 text-sm">
          {segments.map((seg) => (
            <li key={seg.niche} className="flex items-center gap-2">
              <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: seg.color }} />
              <span className="font-medium">{seg.label}</span>
              <span className="ml-auto text-muted-foreground tabular-nums">
                {seg.count}/20 · {Math.round(seg.pct)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
