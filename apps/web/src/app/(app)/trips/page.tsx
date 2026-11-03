import { BookOpen, Building, Calendar, CircleCheck, Globe, Lightbulb, Luggage, MapPin, Plus, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TRIP_STATUS_LABELS } from "@tripmate/shared";
import { ProgressBar } from "@/components/progress-bar";
import { TripCover } from "@/components/trip-cover";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { daysUntil, formatMoney, formatTripDates, formatTripLength, pluralize } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { getProfile } from "@/server/profile";
import { listMyTrips, type MyTrip } from "@/server/trips";

export const metadata: Metadata = { title: "My Trips" };

type Tab = "upcoming" | "past";

export default function MyTripsPage({ searchParams }: PageProps<"/trips">) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-space-xl px-margin-mobile py-space-xl md:px-margin">
      <div className="flex flex-col justify-between gap-space-lg sm:flex-row sm:items-end">
        <div className="flex flex-col gap-space-sm">
          <Badge variant="primary" className="px-3 py-1">
            <Luggage />
            Exchange Student Itinerary Space
          </Badge>
          <h1 className="text-headline-lg-mobile text-on-surface md:text-display-lg">My Trips</h1>
          <p className="text-body-lg text-secondary">Your adventures, plans and memories in one place.</p>
        </div>
        <Link href="/trips/new" className={buttonVariants({ size: "lg" })}>
          <Plus data-icon="inline-start" />
          Plan New Trip
        </Link>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-surface-container-low" />}>
        <Trips searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Trips({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const [trips, profile, query] = await Promise.all([listMyTrips(user.id), getProfile(user.id), searchParams]);
  if (!profile) redirect("/profile/edit");

  const tab: Tab = query.tab === "past" ? "past" : "upcoming";
  const past = trips.filter((t) => t.status === "completed");
  const upcoming = trips.filter((t) => t.status !== "completed");
  const shown = tab === "past" ? [...past].reverse() : upcoming;

  // Stats from completed trips. Destinations are free text ("Berlin, Germany"), so the
  // country is taken from the part after the last comma.
  const cities = new Set(past.map((t) => t.destination.split(",")[0]!.trim().toLowerCase()));
  const countries = [...new Set(past.map((t) => t.destination.split(",").at(-1)!.trim()).filter(Boolean))];

  return (
    <>
      <div className="grid gap-gutter-mobile md:grid-cols-3 md:gap-gutter">
        <Stat label="Countries Visited" value={countries.length} icon={Globe}>
          {countries.length ? countries.join(", ") : "Complete a trip to start your map"}
        </Stat>
        <Stat label="Cities Explored" value={cities.size} icon={Building}>
          {pluralize(upcoming.length, "trip")} coming up
        </Stat>
        <Stat label="Completed Trips" value={past.length} icon={BookOpen}>
          <Link href="/trips?tab=past" className="text-label-md text-primary hover:underline">
            View past trips →
          </Link>
        </Stat>
      </div>

      <div className="flex gap-space-lg border-b border-outline-variant/60">
        {(
          [
            ["upcoming", "Upcoming", upcoming.length],
            ["past", "Past & Journal", past.length],
          ] as const
        ).map(([id, label, count]) => (
          <Link
            key={id}
            href={id === "upcoming" ? "/trips" : "/trips?tab=past"}
            aria-current={tab === id ? "page" : undefined}
            className={cn(
              "flex items-center gap-space-sm border-b-2 pb-space-sm text-title-sm transition-colors",
              tab === id ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface",
            )}
          >
            {label}
            <span className="rounded-full bg-surface-container-low px-2 text-label-sm">{count}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-space-lg lg:grid-cols-[1fr_22rem] lg:items-start [&>*]:min-w-0">
        <div className="flex flex-col gap-space-lg">
          {shown.length === 0 ? (
            <div className="flex flex-col items-center gap-space-md rounded-3xl border border-dashed border-outline-variant px-space-lg py-space-xl text-center">
              <h2 className="text-title-md text-on-surface">{tab === "past" ? "No completed trips yet" : "No upcoming trips"}</h2>
              <p className="max-w-sm text-body-sm text-secondary">
                {tab === "past"
                  ? "When a trip is over, mark it as completed in the planner and it will show up here."
                  : "Plan a trip on your own, or find one to join on Explore."}
              </p>
              {tab === "upcoming" && (
                <div className="flex flex-wrap justify-center gap-space-sm">
                  <Link href="/trips/new" className={buttonVariants()}>
                    Plan a trip
                  </Link>
                  <Link href="/explore" className={buttonVariants({ variant: "subtle" })}>
                    Explore trips
                  </Link>
                </div>
              )}
            </div>
          ) : (
            shown.map((trip) => <MyTripCard key={trip.id} trip={trip} />)
          )}
        </div>

        <aside className="flex flex-col gap-space-lg">
          <section className="overflow-hidden rounded-3xl border border-outline-variant/60 bg-surface-container-lowest shadow-level-1">
            <TripCover destination="Wrocław" className="aspect-[16/8]">
              <div className="absolute inset-x-space-md bottom-space-md flex flex-col gap-1">
                <Badge variant="solid">Memories · Coming soon</Badge>
                <p className="text-title-md text-white">On This Day</p>
              </div>
            </TripCover>
            <div className="flex flex-col gap-space-sm p-space-lg">
              <p className="text-body-sm text-on-surface-variant">
                Soon you&apos;ll be able to add photos and notes to completed trips — and see where you were a year ago
                today.
              </p>
            </div>
          </section>

          <section className="flex flex-col gap-space-md rounded-3xl bg-surface-container-low/70 p-space-lg">
            <h2 className="flex items-center gap-space-sm text-title-md text-on-surface">
              <Lightbulb className="size-5 text-primary" />
              Tips
            </h2>
            <ul className="flex flex-col gap-space-sm text-body-sm text-on-surface-variant">
              <li className="flex gap-space-sm">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
                Add your Instagram or WhatsApp in your profile so buddies can reach you after you accept them.
              </li>
              <li className="flex gap-space-sm">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
                Set a budget target on a trip to track spending in the planner.
              </li>
              <li className="flex gap-space-sm">
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" />
                Private trips are only visible to you — perfect for solo plans.
              </li>
            </ul>
            <Link href="/profile/edit" className="text-label-md text-primary hover:underline">
              Update your profile →
            </Link>
          </section>
        </aside>
      </div>
    </>
  );
}

function Stat({ label, value, icon: Icon, children }: { label: string; value: number; icon: typeof Globe; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-label-md text-on-surface-variant">{label}</p>
          <p className="text-display-lg text-on-surface">{value}</p>
        </div>
        <span className="flex size-11 items-center justify-center rounded-xl bg-surface-container-low text-primary">
          <Icon className="size-5" />
        </span>
      </div>
      <div className="border-t border-outline-variant/40 pt-space-sm text-body-sm text-secondary">{children}</div>
    </section>
  );
}

function MyTripCard({ trip }: { trip: MyTrip }) {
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
