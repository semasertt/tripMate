"use client";

import { Compass, Plus, Luggage, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const isActive = (pathname: string, href: string) =>
  pathname === href || (pathname.startsWith(`${href}/`) && !pathname.startsWith("/trips/new"));

// Desktop header tabs (DESIGN.md "Desktop Navigation").
export function NavLinks() {
  return <NavLinksView pathname={usePathname()} />;
}

// Rendered without an active tab while the pathname streams in (Suspense fallback).
export function NavLinksView({ pathname }: { pathname: string }) {
  const links = [
    { href: "/explore", label: "Explore Trips" },
    { href: "/trips", label: "My Trips" },
  ];

  return (
    <nav className="hidden items-center gap-space-lg md:flex">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "border-b-2 py-1 text-label-md transition-colors",
            isActive(pathname, link.href)
              ? "border-primary text-primary"
              : "border-transparent text-on-surface-variant hover:text-on-surface",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

// DESIGN.md "Mobile Bottom Navigation": fixed dock with a dot under the active item.
export function MobileNav() {
  const pathname = usePathname();
  const items = [
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/trips", label: "My Trips", icon: Luggage },
    { href: "/trips/new", label: "Plan", icon: Plus },
    { href: "/profile/edit", label: "Profile", icon: UserRound },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/60 bg-surface-container-lowest/95 pb-[env(safe-area-inset-bottom)] shadow-level-2 backdrop-blur md:hidden">
      <ul className="grid h-16 grid-cols-4">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/trips/new" ? pathname === href : isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-0.5 text-label-sm",
                  active ? "text-primary" : "text-secondary",
                )}
              >
                {href === "/trips/new" ? (
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary text-on-primary">
                    <Icon className="size-4.5" />
                  </span>
                ) : (
                  <Icon className="size-5" />
                )}
                {label}
                {active && <span className="absolute bottom-1.5 size-1 rounded-full bg-primary" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
