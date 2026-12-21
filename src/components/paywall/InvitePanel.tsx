import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

type InviteData = {
  code: string;
  verifiedCount: number;
  required: number;
  accessUntil?: string | null;
};

export function InvitePanel() {
  const { t } = useTranslation();
  const [data, setData] = useState<InviteData | null>(null);

  useEffect(() => {
    fetch("/api/invite", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => setData(null));
  }, []);

  if (!data?.code) return null;
  const link = `${window.location.origin}/register?invite=${encodeURIComponent(data.code)}`;
  const until = data.accessUntil ? new Date(data.accessUntil) : null;
  const active = until && until.getTime() > Date.now();

  return (
    <div className="mb-8 p-4 border rounded-lg">
      <div className="text-sm text-muted-foreground mb-2">{t("invite.title")}</div>
      <p className="text-sm mb-3">{t("invite.rule")}</p>
      <p className="text-sm font-mono break-all mb-2">{link}</p>
      <p className="text-sm text-muted-foreground">
        {t("invite.progress", { count: data.verifiedCount, required: data.required })}
      </p>
      {active && until && (
        <p className="text-sm mt-2">{t("invite.activeUntil", { date: until.toLocaleDateString() })}</p>
      )}
    </div>
  );
}
