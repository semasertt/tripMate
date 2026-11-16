import { ArrowRight, Radio } from "lucide-react";
import Link from "next/link";
import { TripCover } from "@/components/trip-cover";
import { Badge } from "@/components/ui/badge";
import { parseDate, pluralize } from "@/lib/format";
import type { MyTrip } from "@/server/trips";

// Trips under way today, shown above everything else on My Trips and the profile.
export function HappeningNow({ trips }: { trips: MyTrip[] }) {
  if (trips.length === 0) return null;
  const today = Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);

  return (
    <section className="flex flex-col gap-space-md">
      <h2 className="flex items-center gap-space-sm text-title-md text-on-surface">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-success" />
        </span>
        Happening now
      </h2>
      <div className="grid gap-space-md md:grid-cols-2">
        {trips.map((trip) => {
          const start = parseDate(trip.startDate!).getTime();
          const end = parseDate(trip.endDate!).getTime();
          const day = Math.round((today - start) / 86_400_000) + 1;
          const total = Math.round((end - start) / 86_400_000) + 1;
          const left = total - day;
          return (
            <Link
              key={trip.id}
              href={`/trips/${trip.id}`}
              className="group overflow-hidden rounded-3xl border-2 border-success/40 bg-surface-container-lowest shadow-level-2 transition-shadow hover:shadow-level-3"
            >
              <TripCover destination={trip.destination} className="aspect-[16/7]" sizes="(min-width: 768px) 50vw, 100vw">
                <Badge variant="success" className="absolute top-3 left-3 bg-surface-container-lowest/95">
                  <Radio />
                  Day {day} of {total}
                </Badge>
                <div className="absolute inset-x-space-md bottom-space-md text-white">
                  <p className="text-title-md">{trip.title}</p>
                  <p className="text-body-sm opacity-90">{trip.destination}</p>
                </div>
              </TripCover>
              <div className="flex items-center justify-between gap-space-md p-space-md">
                <p className="text-body-sm text-on-surface-variant">
                  {left === 0 ? "Last day — enjoy it!" : `${pluralize(left, "day")} left`}
                  {trip.acceptedBuddies > 0 && ` · with ${pluralize(trip.acceptedBuddies, "buddy", "buddies")}`}
                </p>
                <span className="flex items-center gap-1 text-label-md text-primary">
                  Open planner
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
