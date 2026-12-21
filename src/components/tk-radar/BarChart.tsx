import { barWidth } from "@/lib/tk-radar";

export type BarItem = {
  name: string;
  sub?: string;
  value: number;
  valueLabel: string;
};

type BarChartProps = {
  items: BarItem[];
  barClassName?: string;
};

/**
 * 纯 CSS 横向条形图：无图表依赖。条宽按最大值归一化，商品名过长时截断（title 显示全名）。
 */
export function BarChart({ items, barClassName = "bg-primary" }: BarChartProps) {
  const max = items.length > 0 ? Math.max(...items.map((i) => i.value)) : 0;
  return (
    <div className="space-y-3">
      {items.map((item, idx) => (
        <div key={`${item.name}-${idx}`} className="flex min-w-0 items-center gap-2 text-sm">
          <span className="w-5 shrink-0 text-right font-semibold text-muted-foreground tabular-nums">
            {idx + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-baseline justify-between gap-2">
              <span className="min-w-0 truncate font-medium" title={item.name}>
                {item.name}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{item.valueLabel}</span>
            </div>
            <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full ${barClassName}`}
                style={{ width: `${barWidth(item.value, max)}%` }}
              />
            </div>
            {item.sub && (
              <div className="mt-0.5 truncate text-xs text-muted-foreground" title={item.sub}>
                {item.sub}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
