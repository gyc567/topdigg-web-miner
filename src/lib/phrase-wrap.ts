const PUNCTUATION = /^[\p{P}\p{S}]+$/u;
const SPACES = /^\s+$/;
const CJK_SUFFIX = /^[性的者们們化]$/;
const CJK_CHAR = /^[\u3400-\u9fff]$/;
const CJK_TEXT = /^[\u3400-\u9fff]+$/;

function segmentWords(text: string, locale: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(locale, { granularity: "word" });
    return [...segmenter.segment(text)].map((part) => part.segment);
  }
  return text.split(/(\s+|[，。！？、；：,.!?;:]+)/).filter(Boolean);
}

function attachLooseTokens(segments: string[]): string[] {
  const phrases: string[] = [];
  for (const segment of segments) {
    if (!segment) continue;
    if (
      phrases.length &&
      (PUNCTUATION.test(segment) || SPACES.test(segment) || CJK_SUFFIX.test(segment))
    ) {
      phrases[phrases.length - 1] += segment;
      continue;
    }
    phrases.push(segment);
  }
  return phrases;
}

function bindSingleCjk(phrases: string[]): string[] {
  const bound: string[] = [];
  for (let i = 0; i < phrases.length; i += 1) {
    const current = phrases[i];
    const next = phrases[i + 1];
    if (CJK_CHAR.test(current) && next && CJK_TEXT.test(next.replace(/[，。！？、；：\s]/g, ""))) {
      phrases[i + 1] = current + next;
      continue;
    }
    if (CJK_CHAR.test(current) && bound.length && CJK_TEXT.test(bound[bound.length - 1].replace(/[，。！？、；：\s]/g, ""))) {
      bound[bound.length - 1] += current;
      continue;
    }
    bound.push(current);
  }
  return bound;
}

/** Keep CJK words and Latin tokens intact so titles wrap by phrase, not by character. */
export function splitIntoPhrases(text: string, locale = "zh-Hans"): string[] {
  if (!text) return [];
  return bindSingleCjk(attachLooseTokens(segmentWords(text, locale)));
}
