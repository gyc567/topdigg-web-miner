import { PropsWithChildren } from "react";
import { useTranslation } from "react-i18next";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { InviteClaimer } from "@/components/paywall/InviteClaimer";

const Layout = ({ children }: PropsWithChildren) => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <a className="skip-link" href="#main-content">{t("nav.skip")}</a>
      <InviteClaimer />
      <SiteHeader />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <div className="container py-10">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Layout;
