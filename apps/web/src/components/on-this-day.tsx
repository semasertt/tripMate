import { CalendarHeart } from "lucide-react";
import Link from "next/link";
import { TripCover } from "@/components/trip-cover";
import { Badge } from "@/components/ui/badge";
import { mediaUrl } from "@/lib/media-url";
import { pluralize } from "@/lib/format";
import { getOnThisDay } from "@/server/journal";

// Design: "On This Day, One Year Ago…" — memories written on today's date in earlier years.
export async function OnThisDay({ userId }: { userId: string }) {
  const memories = await getOnThisDay(userId);
  const first = memories[0];

  if (!first) {
    return (
      <section className="flex flex-col gap-space-sm rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
        <h2 className="flex items-center gap-space-sm text-title-md text-on-surface">
          <CalendarHeart className="size-5 text-tertiary" />
          On This Day
        </h2>
        <p className="text-body-sm text-secondary">
          Add memories in the Journal tab of your trips. A year later, they&apos;ll show up here on the same day.
        </p>
      </section>
    );
  }

  const photo = mediaUrl(first.photoKey);
  return (
    <section className="overflow-hidden rounded-3xl border border-outline-variant/60 bg-surface-container-lowest shadow-level-1">
      <TripCover destination={first.destination} className="aspect-[16/8]">
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- private media served via /api/media redirects
          <img src={photo} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-on-surface/70 to-transparent" />
        <div className="absolute inset-x-space-md bottom-space-md flex flex-col gap-1">
          <Badge variant="solid">Memories · {first.yearsAgo === 1 ? "1 year ago" : `${first.yearsAgo} years ago`}</Badge>
          <p className="text-title-md text-white">On This Day, {first.yearsAgo === 1 ? "One Year Ago" : `${first.yearsAgo} Years Ago`}…</p>
        </div>
      </TripCover>
      <div className="flex flex-col gap-space-md p-space-lg">
        <p className="text-body-sm text-on-surface-variant">
          You were in <strong className="text-on-surface">{first.destination.split(",")[0]}</strong>
          {first.place && ` — ${first.place}`}. “{first.body}”
        </p>
        {memories.length > 1 && <p className="text-label-sm font-normal text-secondary">+{pluralize(memories.length - 1, "more memory", "more memories")} from this day</p>}
        <Link href={`/trips/${first.tripId}?tab=journal`} className="text-label-md text-primary hover:underline">
          Open Trip Journal →
        </Link>
      </div>
    </section>
  );
}
