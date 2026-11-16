import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { mediaUrl } from "@/lib/media-url";
import { getSession } from "@/lib/session";
import { isAdmin } from "@/server/safety";
import { signOutAction } from "@/app/(app)/actions";
import { MobileNav, NavLinks, NavLinksView } from "./nav-links";
import { UserMenu } from "./user-menu";

// Floating pill header: a rounded white bar that hovers over the page with a soft shadow.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 px-space-sm pt-space-sm md:px-space-md md:pt-space-md">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-space-md rounded-full border border-outline-variant/50 bg-surface-container-lowest/85 pr-space-sm pl-space-md shadow-level-2 backdrop-blur-md md:h-16 md:gap-space-lg md:pl-space-lg">
        <Logo />

        <form action="/explore" role="search" className="hidden w-64 lg:block xl:w-80">
          <label className="relative block">
            <span className="sr-only">Search trips or cities</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-secondary" />
            <input
              name="q"
              placeholder="Search trips or cities…"
              className="h-10 w-full rounded-full bg-surface-container-low pr-4 pl-10 text-body-sm text-on-surface outline-none placeholder:text-secondary focus-visible:ring-3 focus-visible:ring-primary/20"
            />
          </label>
        </form>

        <div className="ml-auto flex lg:mx-auto">
          <Suspense fallback={<NavLinksView pathname="" />}>
            <NavLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-space-sm md:gap-space-md">
          <Suspense fallback={<div className="size-10" />}>
            <HeaderActions />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function HeaderActions() {
  const session = await getSession();

  if (!session) {
    return (
      <>
        <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
          Log in
        </Link>
        <Link href="/signup" className={buttonVariants({ className: "hidden sm:inline-flex" })}>
          <Plus data-icon="inline-start" />
          Plan a Trip
        </Link>
      </>
    );
  }

  const { id, name, email, image } = session.user;
  return (
    <>
      <Link href="/trips/new" className={buttonVariants({ className: "hidden md:inline-flex" })}>
        <Plus data-icon="inline-start" />
        Plan a Trip
      </Link>
      <UserMenu user={{ id, name, email, image: mediaUrl(image) }} isAdmin={isAdmin(email)} signOut={signOutAction} />
    </>
  );
}

// Only signed-in users get the bottom dock; its links all lead to signed-in pages.
export async function SignedInMobileNav() {
  const session = await getSession();
  return session ? <MobileNav /> : null;
}
