import { PropsWithChildren } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { InviteClaimer } from "@/components/paywall/InviteClaimer";

const Layout = ({ children }: PropsWithChildren) => {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <InviteClaimer />
      <SiteHeader />
      <main className="flex-1">
        <div className="container py-10">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
};

export default Layout;
