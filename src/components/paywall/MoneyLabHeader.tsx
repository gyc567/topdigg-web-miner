import { useState } from "react";
import { useTranslation } from "react-i18next";
import { normalizeLang, localizeText, type SupportedLocale } from "@/lib/locale";
import { formatDate } from "@/lib/utils";
import type { MoneyLabMeta } from "@/lib/money-lab-data";
import {
  difficultyTone,
  localizeCategory,
  localizeDifficulty,
  localizeTag,
  localizeTimeRequired,
} from "@/lib/money-lab-labels";
import { PhraseText } from "@/components/PhraseText";

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "bg-[hsl(42_70%_86%)] text-[hsl(28_55%_28%)]",
  medium: "bg-[hsl(36_80%_78%)] text-[hsl(24_60%_26%)]",
  hard: "bg-[hsl(18_55%_82%)] text-[hsl(12_50%_28%)]",
};

export function MoneyLabHeader({ post }: { post: MoneyLabMeta }) {
  const { i18n } = useTranslation();
  const locale = normalizeLang(i18n.language) as SupportedLocale;
  const title = localizeText(post.title, locale);
  const description = localizeText(post.description, locale);
  const [coverOk, setCoverOk] = useState(true);

  return (
    <header className="mb-8">
      <div className="flex items-center gap-2 flex-wrap mb-3">
        {post.categories.map((cat) => (
          <span key={cat} className="px-3 py-1 rounded-full text-sm font-medium bg-[hsl(40_90%_82%)] text-[hsl(24_60%_24%)]">
            {localizeCategory(cat, locale)}
          </span>
        ))}
        {post.difficulty && (
          <span className={`px-3 py-1 rounded-full text-sm ${DIFFICULTY_COLORS[difficultyTone(post.difficulty)] || "bg-muted text-muted-foreground"}`}>
            {localizeDifficulty(post.difficulty, locale)}
          </span>
        )}
      </div>
      <h1 className="text-3xl md:text-4xl mb-4"><PhraseText text={title} locale={locale} /></h1>
      <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
        {post.earnings && <span className="text-[hsl(28_70%_32%)] font-semibold text-base">{post.earnings}</span>}
        {post.timeRequired && <span>{localizeTimeRequired(post.timeRequired, locale)}</span>}
        <span>{post.author}</span>
        <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
      </div>
      <p className="text-lg text-muted-foreground mt-4">{description}</p>
      {post.coverImage && coverOk && (
        <div className="mt-8 mb-8 rounded-xl overflow-hidden">
          <img
            src={post.coverImage}
            alt={title}
            width={1200}
            height={post.coverImage.includes("twitter-growth") ? 800 : 630}
            className="h-auto w-full max-h-96 object-cover"
            onError={() => setCoverOk(false)}
          />
        </div>
      )}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span key={tag} className="px-2 py-1 rounded text-xs bg-muted text-muted-foreground">
              {localizeTag(tag, locale)}
            </span>
          ))}
        </div>
      )}
    </header>
  );
}
