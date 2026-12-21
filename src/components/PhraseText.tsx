import { splitIntoPhrases } from "@/lib/phrase-wrap";

export const PhraseText = ({
  text,
  locale,
}: {
  text: string;
  locale?: string;
}) => (
  <>
    {splitIntoPhrases(text, locale).map((phrase, index) => {
      const trimmed = phrase.replace(/\s+$/u, "");
      const trailingSpace = phrase.length > trimmed.length;
      return (
        <span key={`${phrase}-${index}`}>
          <span className="whitespace-nowrap">{trimmed}</span>
          {trailingSpace ? " " : null}
        </span>
      );
    })}
  </>
);
