import { Badge } from "@/components/ui/badge";
import { PhraseText } from "@/components/PhraseText";
import { ExternalLink as ExternalLinkIcon } from "lucide-react";
import { qrImageUrlWebp, qrImageUrlJpg } from "@/assets/qr";
import { formatDate } from "@/lib/utils";
import type { SupportedLocale } from "@/lib/locale";

type SourceInfo = {
  aggregator: string;
  aggregator_url?: string;
  originalName: string;
};

export function AIDailyPostHeader({
  date,
  locale,
  title,
  description,
  tags,
  source,
  aggregatorLabel,
  originalHint,
  originalCaption,
  indexTitle,
}: {
  date: string;
  locale: SupportedLocale;
  title: string;
  description: string;
  tags: string[];
  source: SourceInfo;
  aggregatorLabel: string;
  originalHint: string;
  originalCaption: string;
  indexTitle: string;
}) {
  const showQr = Boolean(source.originalName && source.originalName !== source.aggregator);

  return (
    <header className="mb-6 pb-6 border-b">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
        <span className="text-[hsl(28_55%_28%)] font-medium">{indexTitle}</span>
        <span>·</span>
        <time dateTime={date}>{formatDate(date, locale)}</time>
      </div>

      <h1 className="text-3xl mb-3 leading-snug">
        <PhraseText text={title} locale={locale} />
      </h1>
      <p className="text-muted-foreground mb-4">{description}</p>

      <div className="flex flex-wrap items-center gap-2 text-sm mb-4">
        <Badge variant="outline">
          {aggregatorLabel}：
          {source.aggregator_url ? (
            <a
              href={source.aggregator_url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground ml-1 underline underline-offset-2"
            >
              {source.aggregator}
              <ExternalLinkIcon className="inline h-3 w-3 ml-0.5" />
            </a>
          ) : (
            <span className="ml-1">{source.aggregator}</span>
          )}
        </Badge>
      </div>

      {showQr && (
        <figure className="mb-6 max-w-[12rem]">
          <picture>
            <source srcSet={qrImageUrlWebp} type="image/webp" />
            <img
              src={qrImageUrlJpg}
              alt={originalHint}
              width={430}
              height={430}
              loading="lazy"
              decoding="async"
              className="h-auto w-full rounded-2xl border-[3px] border-[hsl(33_78%_72%)] bg-[hsl(36_100%_96%)] p-2 shadow-sm"
            />
          </picture>
          <figcaption className="mt-2 text-xs text-muted-foreground">{originalCaption}</figcaption>
        </figure>
      )}

      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="text-xs">
            {tag}
          </Badge>
        ))}
      </div>
    </header>
  );
}
