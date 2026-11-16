import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="mt-space-xl border-t border-outline-variant/60 bg-surface-container-lowest pb-20 md:pb-0">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-space-md px-margin-mobile py-space-lg md:flex-row md:items-center md:justify-between md:px-margin">
        <div className="flex flex-col gap-space-xs">
          <Logo />
          <p className="text-body-sm text-secondary">Find travel buddies and plan trips together.</p>
        </div>
        <nav className="flex flex-wrap gap-x-space-lg gap-y-space-sm text-label-md text-on-surface-variant">
          <Link href="/explore" className="hover:text-primary">
            Explore Trips
          </Link>
          <Link href="/trips/new" className="hover:text-primary">
            Plan a Trip
          </Link>
          <Link href="/#how-it-works" className="hover:text-primary">
            How It Works
          </Link>
          <Link href="/privacy" className="hover:text-primary">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-primary">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
