import { Calendar, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { TRIP_STATUS_LABELS } from "@tripmate/shared";
import { ProgressBar } from "@/components/progress-bar";
import { TripCover } from "@/components/trip-cover";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { daysUntil, formatMoney, formatTripDates, formatTripLength, pluralize } from "@/lib/format";
import type { MyTrip } from "@/server/trips";

// A trip the user hosts or joined (design: "My Trips" cards).
export function MyTripCard({ trip }: { trip: MyTrip }) {
  const until = trip.startDate ? daysUntil(trip.startDate) : null;
  const statusLabel =
    trip.status === "confirmed" && until !== null && until >= 0
      ? `Confirmed · Departs in ${pluralize(until, "day")}`
      : TRIP_STATUS_LABELS[trip.status];
  const money = (n: number) => formatMoney(n, trip.currency);

  return (
    <article className="grid overflow-hidden rounded-3xl border border-outline-variant/60 bg-surface-container-lowest shadow-level-1 md:grid-cols-[18rem_1fr]">
      <TripCover destination={trip.destination} className="aspect-[16/9] md:aspect-auto md:min-h-64" sizes="(min-width: 768px) 18rem, 100vw">
        <Badge variant={trip.status === "confirmed" ? "success" : "overlay"} className="absolute top-3 left-3 bg-surface-container-lowest/90">
          {statusLabel}
        </Badge>
        <Badge variant="dark" className="absolute bottom-3 left-3">
          {trip.visibility === "public" ? "Public trip" : "Personal trip"}
        </Badge>
      </TripCover>
      <div className="flex flex-col gap-space-md p-space-lg">
        <div className="flex flex-col gap-space-xs">
          <p className="flex items-center gap-1 text-body-sm text-secondary">
            <MapPin className="size-3.5" />
            {trip.destination} · Departing {trip.departureCity}
          </p>
          <h2 className="text-title-md text-on-surface">
            <Link href={`/trips/${trip.id}`} className="hover:text-primary">
              {trip.title}
            </Link>
          </h2>
          <p className="flex items-center gap-1 text-body-sm text-secondary">
            <Calendar className="size-3.5" />
            {formatTripDates(trip)} ({formatTripLength(trip)})
          </p>
        </div>

        <div className="flex flex-col gap-space-sm rounded-2xl bg-surface-container-low/70 p-space-md">
          <div className="flex justify-between text-label-sm">
            <span className="text-on-surface">
              {trip.activitiesTotal ? `${trip.activitiesDone} of ${pluralize(trip.activitiesTotal, "activity", "activities")} done` : "No activities planned yet"}
            </span>
            <span className="font-normal text-secondary">
              Budget: {money(trip.spent)}
              {trip.budgetTarget ? ` / ${money(trip.budgetTarget)}` : " spent"}
            </span>
          </div>
          <ProgressBar value={trip.budgetTarget ? trip.spent : trip.activitiesDone} max={trip.budgetTarget ?? trip.activitiesTotal} />
        </div>

        {trip.visibility === "public" && (
          <p className="flex items-center gap-space-sm text-body-sm text-on-surface-variant">
            <Users className="size-4 text-primary" />
            {trip.acceptedBuddies ? `${pluralize(trip.acceptedBuddies, "buddy", "buddies")} confirmed` : "No buddies yet"}
            {trip.role === "member" && " · you're a buddy on this trip"}
          </p>
        )}

        <div className="mt-auto flex flex-wrap gap-space-sm border-t border-outline-variant/40 pt-space-md">
          <Link href={`/trips/${trip.id}`} className={buttonVariants()}>
            Open Trip Planner
          </Link>
          {trip.role === "host" && trip.visibility === "public" && (
            <Link href={`/trips/${trip.id}?tab=buddies`} className={buttonVariants({ variant: "outline" })}>
              Manage
              {trip.pendingApplications > 0 && (
                <Badge variant="accent" className="bg-tertiary-container text-on-tertiary-container">
                  {pluralize(trip.pendingApplications, "applicant")}
                </Badge>
              )}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
