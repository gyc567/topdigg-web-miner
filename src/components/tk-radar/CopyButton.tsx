import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckIcon, CopyIcon } from "lucide-react";

type CopyButtonProps = {
  text: string;
  label?: string;
};

/** Copy button with clipboard API + textarea fallback. */
export function CopyButton({ text, label }: CopyButtonProps) {
  const { t } = useTranslation("tkRadar");
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const shown = label ?? t("copy.copyDefault");

  useEffect(() => {
    return () => window.clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
        copied
          ? "bg-green-600 text-white"
          : "bg-primary text-primary-foreground hover:opacity-90"
      }`}
    >
      {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
      {copied ? t("copy.copied") : shown}
    </button>
  );
}
