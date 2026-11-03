import { Suspense } from "react";
import { SignedInMobileNav, SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
      <Suspense>
        <SignedInMobileNav />
      </Suspense>
    </>
  );
}
