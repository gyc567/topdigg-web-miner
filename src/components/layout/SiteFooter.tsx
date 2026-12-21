import { Link } from "react-router-dom";
import { siteConfig } from "@/config/site";
import { splitSiteNav } from "@/config/site-nav";
import { localizeText, normalizeLang } from "@/lib/locale";
import { useTranslation } from "react-i18next";
import { AuthorBio } from "@/components/AuthorBio";

const { content } = splitSiteNav(siteConfig.nav.main, siteConfig.nav.mySites);

export const SiteFooter = () => {
  const { t, i18n } = useTranslation();
  const locale = normalizeLang(i18n.language);
  const year = new Date().getFullYear();
  return (
    <footer className="border-t bg-card/70">
      <div className="container py-10">
        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-3">
            <img src="/cat-face.webp" alt="" className="h-10 w-10 rounded-full" width={40} height={40} />
            <div>
              <p className="font-display text-xl">TopDigg</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">{t("footer.tagline")}</p>
            </div>
          </div>
          <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label={t("nav.columns")}>
            {content.map((item) => (
              <Link key={item.href} to={item.href} className="text-muted-foreground hover:text-foreground">
                {localizeText(item.label, locale)}
              </Link>
            ))}
          </nav>
        </div>
        <div className="text-sm text-muted-foreground flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
          <p>{t("footer.rights", { year, siteName: siteConfig.siteName })}</p>
          <p>
            <Link to="/" className="hover:text-foreground">{siteConfig.siteName}</Link>
            {" · "}
            {t("footer.builtBy", { siteName: siteConfig.siteName })}
          </p>
        </div>
        <AuthorBio />
      </div>
    </footer>
  );
};
