import { ArrowRight, Compass } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center gap-space-xl px-margin-mobile py-space-xl md:px-margin">
      <div className="flex items-center gap-space-sm text-primary">
        <Compass className="size-7" />
        <span className="text-headline-sm">TripMate</span>
      </div>

      <div className="flex max-w-2xl flex-col gap-space-md">
        <span className="w-fit rounded-full bg-surface-container-low px-3 py-1 text-label-sm text-primary">
          Exchange Student Itinerary Space
        </span>
        <h1 className="text-display-lg-mobile text-on-surface md:text-display-lg">
          Plan trips and find travel buddies across Europe.
        </h1>
        <p className="text-body-lg text-secondary">
          Your adventures, plans, and memories in one place.
        </p>
      </div>

      <div className="flex flex-wrap gap-space-md">
        <Link href="/signup" className={buttonVariants({ size: "lg" })}>
          Get started
          <ArrowRight data-icon="inline-end" />
        </Link>
        <Link href="/login" className={buttonVariants({ size: "lg", variant: "subtle" })}>
          Log in
        </Link>
      </div>
    </main>
  );
}
