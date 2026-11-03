import { Compass } from "lucide-react";
import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex w-fit items-center gap-space-sm text-primary">
      <Compass className="size-7" />
      <span className="text-headline-sm">TripMate</span>
    </Link>
  );
}
