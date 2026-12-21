import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { defaultLocale, type SupportedLocale } from "@/lib/locale"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const DATE_LOCALES: Record<SupportedLocale, string> = {
  "zh-Hans": "zh-CN",
  "zh-Hant": "zh-TW",
  en: "en-US",
  ja: "ja-JP",
  vi: "vi-VN",
};

export function formatDate(dateString: string, locale: SupportedLocale = defaultLocale): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat(DATE_LOCALES[locale], {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}
