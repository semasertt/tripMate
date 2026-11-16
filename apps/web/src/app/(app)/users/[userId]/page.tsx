import { GraduationCap, Home, MapPin, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TRAVEL_STYLE_LABELS } from "@tripmate/shared";
import { Avatar } from "@/components/avatar";
import { TripCard } from "@/components/trip-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { firstName } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { getPublicProfile } from "@/server/trip-view";
import { listPublicTripsByHost } from "@/server/trips";
import { BlockButton, ReportDialog } from "@/components/safety-menu";

export const metadata: Metadata = { title: "Profile" };

export default function UserPage({ params }: PageProps<"/users/[userId]">) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-space-xl px-margin-mobile py-space-xl md:px-margin">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-surface-container-low" />}>
        <UserProfile params={params} />
      </Suspense>
    </div>
  );
}

async function UserProfile({ params }: { params: Promise<{ userId: string }> }) {
  const [{ userId }, viewer] = await Promise.all([params, requireUser()]);
  const person = await getPublicProfile(userId, viewer.id);
  if (!person) notFound();
  const trips = await listPublicTripsByHost(userId, viewer.id);
  const isMe = viewer.id === person.id;

  return (
    <>
      {person.blockedByViewer && (
        <p className="rounded-2xl bg-error-container/60 px-4 py-3 text-body-sm text-on-error-container">
          You blocked {person.name}. You won&apos;t see each other&apos;s trips until you unblock them.
        </p>
      )}
      <section className="flex flex-col gap-space-lg rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1 md:flex-row md:items-start md:p-space-xl">
        <Avatar name={person.name} src={person.image} size="xl" />
        <div className="flex flex-1 flex-col gap-space-sm">
          <div className="flex flex-wrap items-center justify-between gap-space-md">
            <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">{person.name}</h1>
            {isMe ? (
              <Link href="/profile/edit" className={buttonVariants({ variant: "outline", size: "sm" })}>
                <Pencil data-icon="inline-start" />
                Edit profile
              </Link>
            ) : (
              <div className="flex flex-wrap items-center gap-space-xs">
                <ReportDialog userId={person.id} name={person.name} />
                <BlockButton userId={person.id} name={person.name} blocked={person.blockedByViewer} />
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-x-space-lg gap-y-1 text-body-sm text-secondary">
            {person.homeCity && (
              <span className="flex items-center gap-1">
                <MapPin className="size-4" />
                Lives in {person.homeCity}
              </span>
            )}
            {person.country && (
              <span className="flex items-center gap-1">
                <Home className="size-4" />
                From {person.country}
              </span>
            )}
            {person.university && (
              <span className="flex items-center gap-1">
                <GraduationCap className="size-4" />
                {person.university}
              </span>
            )}
          </div>
          {person.bio && <p className="mt-space-sm text-body-md text-on-surface-variant">{person.bio}</p>}
          {person.travelStyles.length > 0 && (
            <div className="mt-space-sm flex flex-wrap gap-space-sm">
              {person.travelStyles.map((s) => (
                <Badge key={s} variant="primary" className="px-3 py-1">
                  {TRAVEL_STYLE_LABELS[s].emoji} {TRAVEL_STYLE_LABELS[s].label}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-space-md">
        <h2 className="text-headline-sm text-on-surface">
          {isMe ? "Your open trips" : `${firstName(person.name)}'s open trips`}
        </h2>
        {trips.length ? (
          <div className="grid gap-gutter-mobile sm:grid-cols-2 md:gap-gutter">
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        ) : (
          <p className="rounded-3xl border border-dashed border-outline-variant px-space-lg py-space-xl text-center text-body-sm text-secondary">
            No open public trips right now.
          </p>
        )}
      </section>
    </>
  );
}
