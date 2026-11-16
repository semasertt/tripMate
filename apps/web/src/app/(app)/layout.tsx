import { Suspense } from "react";
import { SignedInMobileNav, SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { VerifyEmailBanner } from "@/components/site/verify-email-banner";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <Suspense>
        <VerifyEmailBanner />
      </Suspense>
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
      <Suspense>
        <SignedInMobileNav />
      </Suspense>
    </>
  );
}
