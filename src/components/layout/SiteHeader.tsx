import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { siteConfig } from "@/config/site";
import { splitSiteNav } from "@/config/site-nav";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { localizeText, normalizeLang } from "@/lib/locale";
import { useTranslation } from "react-i18next";
import { useSession, authClient } from "@/lib/auth-client";
import { HeaderContentNav, HeaderMoreMenu } from "./HeaderNav";

const { content, tools } = splitSiteNav(siteConfig.nav.main, siteConfig.nav.mySites);

function AuthNav() {
  const { t } = useTranslation();
  const { data: session, isPending } = useSession();
  if (isPending) {
    return <span className="inline-flex h-7 w-14 rounded-full border border-transparent" aria-hidden="true" />;
  }
  if (!session?.user) {
    return (
      <NavLink
        to="/login"
        className="whitespace-nowrap rounded-full border border-border bg-card px-3 py-1 text-sm text-foreground hover:bg-accent"
      >
        {t("auth.login")}
      </NavLink>
    );
  }
  return (
    <>
      <NavLink
        to="/account"
        className="whitespace-nowrap rounded-full border border-border bg-card px-3 py-1 text-sm text-foreground hover:bg-accent"
      >
        {t("auth.account")}
      </NavLink>
      <button
        onClick={() => authClient.signOut().then(() => location.assign("/"))}
        className="whitespace-nowrap text-sm text-muted-foreground hover:text-foreground"
      >
        {t("auth.logout")}
      </button>
    </>
  );
}

export const SiteHeader = () => {
  const { t, i18n } = useTranslation();
  const currentLocale = normalizeLang(i18n.language);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const closeMenu = () => setOpen(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur">
      <div className="container flex min-h-16 items-center justify-between gap-2 py-2">
        <Link to="/" aria-label={siteConfig.siteName} className="flex items-center gap-2 shrink-0" onClick={closeMenu}>
          <img
            src="/cat-face.webp"
            alt=""
            className="h-10 w-10 rounded-full"
            width={40}
            height={40}
          />
          <span className="font-display text-2xl leading-none text-foreground">
            Top<span className="text-[hsl(28_70%_28%)]">Digg</span>
          </span>
        </Link>

        <HeaderContentNav
          items={content}
          locale={currentLocale}
          label={t("nav.main")}
          className="hidden xl:flex flex-1 items-center justify-center gap-0.5"
        />

        <div className="hidden md:flex items-center gap-2">
          <HeaderMoreMenu items={tools} locale={currentLocale} label={t("nav.more")} />
          <AuthNav />
          <LanguageSwitcher />
        </div>

        <button
          type="button"
          className="md:hidden rounded-full border border-border bg-card p-2"
          aria-expanded={open}
          aria-label={t("nav.menu")}
          onClick={() => setOpen((value) => !value)}
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <div className="xl:hidden hidden md:block border-t">
        <div className="container py-2">
          <HeaderContentNav
            items={content}
            locale={currentLocale}
            label={t("nav.main")}
            className="flex flex-wrap items-center gap-1"
          />
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t bg-card">
          <div className="container flex flex-col gap-3 py-3">
            <HeaderContentNav
              items={content}
              locale={currentLocale}
              label={t("nav.main")}
              className="flex flex-col gap-1"
              onNavigate={closeMenu}
            />
            <div className="flex flex-col gap-1">
              <p className="px-2 text-xs text-muted-foreground">{t("nav.more")}</p>
              {tools.map((item) =>
                item.external || item.href.startsWith("http") ? (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg px-2 py-2 text-sm text-muted-foreground"
                  >
                    {localizeText(item.label, currentLocale)}
                  </a>
                ) : (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    onClick={closeMenu}
                    className="rounded-lg px-2 py-2 text-sm text-muted-foreground"
                  >
                    {localizeText(item.label, currentLocale)}
                  </NavLink>
                ),
              )}
            </div>
            <div className="flex items-center gap-3">
              <AuthNav />
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
