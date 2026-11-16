import {
  AtSign,
  Calendar,
  Eye,
  GraduationCap,
  Home,
  Lock,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Settings,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { APPLICATION_STATUS_LABELS, TRAVEL_STYLE_LABELS, TRIP_STATUS_LABELS } from "@tripmate/shared";
import { Avatar } from "@/components/avatar";
import { HappeningNow } from "@/components/happening-now";
import { OnThisDay } from "@/components/on-this-day";
import { SavedNotice } from "@/components/saved-notice";
import { TripCover } from "@/components/trip-cover";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDate, formatTripDates, pluralize, tripPhase } from "@/lib/format";
import { mediaUrl } from "@/lib/media-url";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { listMyApplications } from "@/server/applications";
import { getProfile } from "@/server/profile";
import { storageEnabled } from "@/server/storage";
import { listMyTrips, type MyTrip } from "@/server/trips";
import { AvatarControls } from "./avatar-controls";

export const metadata: Metadata = { title: "My Profile" };

type Tab = "upcoming" | "hosting" | "past" | "requests";

export default function MyProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-space-lg px-margin-mobile py-space-xl md:px-margin">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-surface-container-low" />}>
        <MyProfile searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function MyProfile({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  const [profile, trips, requests, query] = await Promise.all([
    getProfile(user.id),
    listMyTrips(user.id),
    listMyApplications(user.id),
    searchParams,
  ]);

  const now = trips.filter((t) => tripPhase(t) === "now");
  const upcoming = trips.filter((t) => tripPhase(t) === "upcoming");
  const past = trips.filter((t) => tripPhase(t) === "past").reverse();
  const hosting = trips.filter((t) => t.role === "host");
  const countries = new Set(past.map((t) => t.destination.split(",").at(-1)!.trim()).filter(Boolean));

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "upcoming", label: "Upcoming", count: upcoming.length },
    { id: "hosting", label: "Planned by me", count: hosting.length },
    { id: "past", label: "Past trips", count: past.length },
    { id: "requests", label: "My requests", count: requests.length },
  ];
  const tab = tabs.find((t) => t.id === query.tab)?.id ?? "upcoming";
  const list = tab === "upcoming" ? upcoming : tab === "hosting" ? hosting : past;

  return (
    <>
      {query.saved && <SavedNotice welcome={query.saved === "welcome"} />}
      {/* Header */}
      <section className="overflow-hidden rounded-3xl border border-outline-variant/60 bg-surface-container-lowest shadow-level-1">
        <div className="h-28 bg-linear-to-r from-primary to-primary-container md:h-36" />
        <div className="flex flex-col gap-space-lg px-space-lg pb-space-lg md:flex-row md:items-end md:px-space-xl">
          <div className="-mt-12 flex flex-col items-start gap-space-sm md:-mt-14">
            <Avatar name={user.name} src={mediaUrl(user.image)} size="xl" className="size-24 text-headline-md ring-4 md:size-28" />
            {storageEnabled() && <AvatarControls hasPhoto={Boolean(user.image)} />}
          </div>
          <div className="flex flex-1 flex-col gap-space-xs">
            <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">{user.name}</h1>
            {profile ? (
              <div className="flex flex-wrap gap-x-space-lg gap-y-1 text-body-sm text-secondary">
                {profile.homeCity && (
                  <span className="flex items-center gap-1">
                    <MapPin className="size-4" />
                    Lives in {profile.homeCity}
                  </span>
                )}
                {profile.country && (
                  <span className="flex items-center gap-1">
                    <Home className="size-4" />
                    From {profile.country}
                  </span>
                )}
                {profile.university && (
                  <span className="flex items-center gap-1">
                    <GraduationCap className="size-4" />
                    {profile.university}
                  </span>
                )}
              </div>
            ) : (
              <p className="text-body-sm text-secondary">Your profile isn&apos;t complete yet.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-space-sm">
            <Link href="/profile/edit" className={buttonVariants({ size: "sm" })}>
              <Pencil data-icon="inline-start" />
              Edit profile
            </Link>
            <Link href={`/users/${user.id}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
              <Eye data-icon="inline-start" />
              Public view
            </Link>
            <Link href="/settings" className={buttonVariants({ size: "icon-sm", variant: "ghost" })} aria-label="Settings">
              <Settings />
            </Link>
          </div>
        </div>
      </section>

      <div className="grid gap-space-lg lg:grid-cols-[1fr_22rem] lg:items-start [&>*]:min-w-0">
        <div className="flex flex-col gap-space-lg">
          <HappeningNow trips={now} />

          {/* Stats */}
          <div className="grid grid-cols-2 gap-gutter-mobile sm:grid-cols-4">
            <Stat label="Upcoming" value={upcoming.length + now.length} />
            <Stat label="Hosting" value={hosting.length} />
            <Stat label="Completed" value={past.length} />
            <Stat label="Countries" value={countries.size} />
          </div>

          {/* Trip tabs */}
          <section className="flex flex-col gap-space-md">
            <nav className="flex gap-space-lg overflow-x-auto border-b border-outline-variant/60">
              {tabs.map((t) => (
                <Link
                  key={t.id}
                  href={t.id === "upcoming" ? "/profile" : `/profile?tab=${t.id}`}
                  scroll={false}
                  aria-current={tab === t.id ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-space-sm border-b-2 pb-space-sm text-title-sm whitespace-nowrap transition-colors",
                    tab === t.id ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {t.label}
                  <span className="rounded-full bg-surface-container-low px-2 text-label-sm">{t.count}</span>
                </Link>
              ))}
            </nav>

            {tab === "requests" ? (
              requests.length === 0 ? (
                <Empty>No open requests. Find a trip to join on Explore.</Empty>
              ) : (
                <ul className="flex flex-col gap-space-sm">
                  {requests.map((r) => (
                    <li key={r.id}>
                      <Link
                        href={`/trips/${r.trip.id}`}
                        className="flex items-center gap-space-md rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-space-md shadow-level-1 hover:shadow-level-2"
                      >
                        <TripCover destination={r.trip.destination} className="size-16 shrink-0 rounded-xl" sizes="64px" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-title-sm text-on-surface">{r.trip.title}</p>
                          <p className="truncate text-body-sm text-secondary">
                            Hosted by {r.trip.host.name} · {formatTripDates(r.trip)}
                          </p>
                          <p className="text-label-sm font-normal text-secondary">Sent {formatDate(r.createdAt)}</p>
                        </div>
                        <Badge variant={r.status === "pending" ? "primary" : "neutral"}>{APPLICATION_STATUS_LABELS[r.status]}</Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )
            ) : list.length === 0 ? (
              <Empty>
                {tab === "past" ? "No completed trips yet." : tab === "hosting" ? "You haven't planned a trip yet." : "Nothing coming up."}{" "}
                <Link href="/trips/new" className="text-primary hover:underline">
                  Plan a trip
                </Link>
              </Empty>
            ) : (
              <ul className="grid gap-space-md sm:grid-cols-2">
                {list.map((t) => (
                  <li key={t.id}>
                    <TripTile trip={t} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-space-lg">
          {profile && (
            <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
              <h2 className="text-title-md text-on-surface">About me</h2>
              {profile.bio ? (
                <p className="text-body-md text-on-surface-variant">{profile.bio}</p>
              ) : (
                <p className="text-body-sm text-secondary">No bio yet.</p>
              )}
              {profile.travelStyles.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {profile.travelStyles.map((s) => (
                    <Badge key={s} variant="primary">
                      {TRAVEL_STYLE_LABELS[s].emoji} {TRAVEL_STYLE_LABELS[s].label}
                    </Badge>
                  ))}
                </div>
              )}
              <div className="flex flex-col gap-space-xs border-t border-outline-variant/40 pt-space-md">
                <p className="flex items-center gap-1 text-label-sm text-secondary">
                  <Lock className="size-3.5" />
                  Only shared with people on your trips
                </p>
                <p className="flex items-center gap-space-sm text-body-sm text-on-surface">
                  <AtSign className="size-4 text-primary" />
                  {profile.instagram ?? <span className="text-secondary">No Instagram added</span>}
                </p>
                <p className="flex items-center gap-space-sm text-body-sm text-on-surface">
                  <MessageCircle className="size-4 text-[#1f7a5a]" />
                  {profile.whatsapp ?? <span className="text-secondary">No WhatsApp added</span>}
                </p>
              </div>
            </section>
          )}
          <OnThisDay userId={user.id} />
          <Link href="/trips/new" className={buttonVariants({ size: "lg" })}>
            <Plus data-icon="inline-start" />
            Plan a new trip
          </Link>
        </aside>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-space-md shadow-level-1">
      <span className="text-headline-md text-on-surface">{value}</span>
      <span className="text-label-sm text-secondary">{label}</span>
    </div>
  );
}

function TripTile({ trip }: { trip: MyTrip }) {
  return (
    <Link
      href={`/trips/${trip.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-outline-variant/60 bg-surface-container-lowest shadow-level-1 transition-shadow hover:shadow-level-2"
    >
      <TripCover destination={trip.destination} className="aspect-[16/7]" sizes="(min-width: 640px) 33vw, 100vw">
        <div className="absolute inset-x-3 top-3 flex justify-between gap-2">
          <Badge variant="overlay">{trip.role === "host" ? "Hosting" : "Joined"}</Badge>
          <Badge variant="dark">{trip.visibility === "public" ? "Public" : "Private"}</Badge>
        </div>
      </TripCover>
      <div className="flex flex-1 flex-col gap-1 p-space-md">
        <p className="text-title-sm text-on-surface group-hover:text-primary">{trip.title}</p>
        <p className="flex items-center gap-1 text-body-sm text-secondary">
          <MapPin className="size-3.5" />
          {trip.destination}
        </p>
        <p className="flex items-center gap-1 text-body-sm text-secondary">
          <Calendar className="size-3.5" />
          {formatTripDates(trip)}
        </p>
        <div className="mt-auto flex items-center justify-between pt-space-sm">
          <Badge variant={trip.status === "completed" ? "neutral" : "success"}>{TRIP_STATUS_LABELS[trip.status]}</Badge>
          {trip.visibility === "public" && (
            <span className="text-label-sm font-normal text-secondary">
              {trip.acceptedBuddies ? pluralize(trip.acceptedBuddies, "buddy", "buddies") : "No buddies yet"}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-3xl border border-dashed border-outline-variant px-space-lg py-space-xl text-center text-body-sm text-secondary">
      {children}
    </p>
  );
}
