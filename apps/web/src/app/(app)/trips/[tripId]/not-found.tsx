import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function TripNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-space-md px-margin-mobile py-20 text-center">
      <h1 className="text-headline-md text-on-surface">Trip not found</h1>
      <p className="text-body-md text-secondary">It may have been deleted, or it&apos;s a private trip you&apos;re not part of.</p>
      <Link href="/explore" className={buttonVariants()}>
        Explore open trips
      </Link>
    </div>
  );
}
