import { Compass, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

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
        <Button size="lg">
          <Plus data-icon="inline-start" />
          Plan a Trip
        </Button>
        <Button size="lg" variant="subtle">
          Explore Trips
        </Button>
        <Button size="lg" variant="accent">
          <Users data-icon="inline-start" />
          Find Buddies
        </Button>
      </div>
    </main>
  );
}
