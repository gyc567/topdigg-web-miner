import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { normalizeLang, type SupportedLocale } from "@/lib/locale";
import { moneyLabDataSource, type MoneyLabMeta } from "@/lib/money-lab-data";
import { localizeText } from "@/lib/locale";
import { SEO } from "@/components/SEO";
import { makeCollectionPageSchema } from "@/lib/jsonld";
import { MoneyLabCatalog } from "@/components/money-lab/MoneyLabCatalog";
import { MoneyLabColumnLock } from "@/components/paywall/MoneyLabColumnLock";
import { useSession } from "@/lib/auth-client";

const MoneyLabIndex = () => {
  const { t, i18n } = useTranslation();
  const currentLocale = normalizeLang(i18n.language) as SupportedLocale;
  const { data: session } = useSession();
  const [posts, setPosts] = useState<MoneyLabMeta[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    moneyLabDataSource.getCatalog().then((catalog) => {
      setPosts(catalog ?? null);
      setLoading(false);
    });
  }, [session?.user?.id]);

  if (loading) {
    return <div className="py-20 text-center text-muted-foreground">{t("post.loading", "Loading…")}</div>;
  }

  const catalog = posts ?? [];
  const unlocked = catalog.length > 0;

  return (
    <>
      <SEO
        title={t("moneyLab.indexTitle", "零门槛赚钱实验室")}
        description={t("moneyLab.indexDesc", "分享真实可复制的零门槛赚钱案例")}
        path="/money-lab"
        breadcrumbs={[
          { name: "Home", url: "https://www.topdigg.com/" },
          { name: t("moneyLab.indexTitle", "零门槛赚钱实验室"), url: "https://www.topdigg.com/money-lab" },
        ]}
        jsonLd={
          unlocked
            ? makeCollectionPageSchema({
                title: t("moneyLab.indexTitle", "零门槛赚钱实验室"),
                description: t("moneyLab.indexDesc", "分享真实可复制的零门槛赚钱案例"),
                url: "/money-lab",
                items: catalog.map((p, i) => ({
                  name: localizeText(p.title, currentLocale),
                  url: `https://www.topdigg.com/money-lab/${p.slug}`,
                  position: i + 1,
                })),
              })
            : undefined
        }
      />
      <header className="mb-8">
        <h1 className="text-3xl">{t("moneyLab.indexTitle", "零门槛赚钱实验室")}</h1>
        <p className="text-muted-foreground mt-2">{t("moneyLab.indexDesc", "分享真实可复制的零门槛赚钱案例")}</p>
      </header>
      {unlocked ? <MoneyLabCatalog posts={catalog} /> : <MoneyLabColumnLock signedIn={Boolean(session?.user)} />}
    </>
  );
};

export default MoneyLabIndex;
