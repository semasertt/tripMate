import { Clock, MapPin, Navigation, UserSearch, Users } from "lucide-react";
import Link from "next/link";
import {
  BUDGET_STYLE_LABELS,
  GROUP_PREFERENCE_LABELS,
  TRAVEL_STYLE_LABELS,
} from "@tripmate/shared";
import { Avatar } from "@/components/avatar";
import { mediaUrl } from "@/lib/media-url";
import { TripCover } from "@/components/trip-cover";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatTripDates, formatTripLength, pluralize } from "@/lib/format";
import type { ExploreTrip } from "@/server/trips";

export function buddiesWanted(min: number | null, max: number | null) {
  if (!max) return "Open to buddies";
  if (min && min !== max) return `Looking for ${min}–${max} travel buddies`;
  return `Looking for ${pluralize(max, "buddy", "buddies")}`;
}

export function spotsLeft(max: number | null, accepted: number) {
  return max ? Math.max(0, max - accepted) : null;
}

// Explore grid card (design: "Explore Trips" screen).
export function TripCard({ trip }: { trip: ExploreTrip }) {
  const spots = spotsLeft(trip.buddiesWantedMax, trip.acceptedBuddies);
  const firstStyle = trip.travelStyles[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-outline-variant/60 bg-surface-container-lowest shadow-level-1 transition-shadow hover:shadow-level-2">
      <Link href={`/trips/${trip.id}`} tabIndex={-1} aria-hidden>
        <TripCover destination={trip.destination} className="aspect-[16/10]">
          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            {trip.groupPreference !== "everyone" ? (
              <Badge variant="overlay" className="text-tertiary">
                {GROUP_PREFERENCE_LABELS[trip.groupPreference]}
              </Badge>
            ) : firstStyle ? (
              <Badge variant="overlay">
                {TRAVEL_STYLE_LABELS[firstStyle].emoji} {TRAVEL_STYLE_LABELS[firstStyle].label}
              </Badge>
            ) : (
              <span />
            )}
            {spots !== null && (
              <Badge variant={spots > 0 ? "solid" : "dark"}>
                {spots > 0 ? `${pluralize(spots, "spot")} open` : "Full"}
              </Badge>
            )}
          </div>
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-label-sm text-white">
            <span className="flex items-center gap-1">
              <Navigation className="size-3.5" />
              From {trip.departureCity}
            </span>
            <span className="flex items-center gap-1">
              {trip.groupPreference === "everyone" ? (
                <>
                  <Users className="size-3.5" />
                  Everyone welcome
                </>
              ) : (
                <>
                  <Clock className="size-3.5" />
                  {formatTripLength(trip)}
                </>
              )}
            </span>
          </div>
        </TripCover>
      </Link>

      <div className="flex flex-1 flex-col gap-space-md p-space-lg">
        <div className="flex flex-col gap-space-xs">
          <p className="flex items-center gap-1 text-label-sm text-secondary">
            <MapPin className="size-3.5" />
            {trip.destination}
          </p>
          <h3 className="text-title-md text-on-surface">
            <Link href={`/trips/${trip.id}`} className="hover:text-primary">
              {trip.title}
            </Link>
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Badge>{formatTripDates(trip)}</Badge>
          {trip.dateMode === "exact" && <Badge>{formatTripLength(trip)}</Badge>}
          <Badge variant={trip.budgetStyle === "low" ? "primary" : "neutral"}>
            {BUDGET_STYLE_LABELS[trip.budgetStyle].label}
          </Badge>
        </div>

        <p className="flex items-center gap-space-sm rounded-xl border border-outline-variant/60 bg-surface-container-low/50 px-3 py-2.5 text-body-sm text-on-surface-variant">
          <UserSearch className="size-4 text-primary" />
          {buddiesWanted(trip.buddiesWantedMin, trip.buddiesWantedMax)}
        </p>

        <div className="mt-auto flex items-center justify-between gap-space-sm border-t border-outline-variant/40 pt-space-md">
          <div className="flex min-w-0 items-center gap-space-sm">
            <Avatar name={trip.host.name} src={mediaUrl(trip.host.image)} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-label-md text-on-surface">{trip.host.name}</p>
              {trip.host.university && <p className="truncate text-label-sm font-normal text-secondary">{trip.host.university}</p>}
            </div>
          </div>
          <Link href={`/trips/${trip.id}`} className={buttonVariants({ size: "sm" })}>
            View Trip
          </Link>
        </div>
      </div>
    </article>
  );
}
