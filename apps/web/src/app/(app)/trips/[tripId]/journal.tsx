import { BookOpen, ImageOff, MapPin } from "lucide-react";
import { PhotoUploadButton } from "@/components/photo-upload-button";
import { formatDate, parseDate } from "@/lib/format";
import { mediaUrl } from "@/lib/media-url";
import { getJournal } from "@/server/journal";
import { storageEnabled } from "@/server/storage";
import type { TripView } from "@/server/trip-view";
import { DeleteMemoryButton, DeletePhotoButton, MemoryDialog } from "./journal-client";

type Photo = { id: string; key: string; uploaderId: string };

// Design: "Journal & Memories" tab — a shared, dated scrapbook for everyone on the trip.
export async function JournalTab({ view, viewerId }: { view: TripView; viewerId: string }) {
  const { trip, role } = view;
  const { memories, loosePhotos } = await getJournal(trip.id);
  const uploads = storageEnabled();
  const today = new Date().toISOString().slice(0, 10);
  const defaultDate = trip.startDate && trip.startDate <= today ? trip.startDate : today;
  const canDelete = (ownerId: string) => ownerId === viewerId || role === "host";

  return (
    <div className="flex flex-col gap-space-lg">
      <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
        <div className="flex flex-wrap items-start justify-between gap-space-md">
          <div className="flex items-start gap-space-md">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-tertiary-fixed text-tertiary">
              <BookOpen className="size-4.5" />
            </span>
            <div>
              <h2 className="text-title-md text-on-surface">Journal &amp; Memories</h2>
              <p className="text-body-sm text-secondary">Notes and photos from the trip, shared with everyone on it.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-space-sm">
            {uploads && <PhotoUploadButton variant="outline" size="sm" fields={{ kind: "photo", tripId: trip.id }} />}
            <MemoryDialog tripId={trip.id} defaultDate={defaultDate} />
          </div>
        </div>
        {!uploads && (
          <p className="flex items-center gap-space-sm rounded-xl bg-surface-container-low px-3 py-2 text-label-sm font-normal text-secondary">
            <ImageOff className="size-4" />
            Photo uploads will appear here once storage is connected. Written memories work already.
          </p>
        )}
      </section>

      {memories.length === 0 && loosePhotos.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-outline-variant px-space-lg py-space-xl text-center text-body-sm text-secondary">
          No memories yet. Add the first one — a funny moment, the best meal, a view you don&apos;t want to forget.
        </p>
      ) : (
        <ol className="relative flex flex-col gap-space-lg border-l-2 border-primary-fixed pl-space-lg">
          {memories.map((m) => (
            <li key={m.id} className="relative">
              <span className="absolute top-5 -left-[calc(var(--spacing-space-lg)+5px)] size-2.5 rounded-full bg-primary ring-4 ring-surface" />
              <article className="group flex flex-col gap-space-sm rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
                <header className="flex items-start justify-between gap-space-md">
                  <div>
                    <p className="text-label-sm text-primary">
                      {parseDate(m.memoryDate).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
                    </p>
                    {m.place && (
                      <p className="flex items-center gap-1 text-label-md text-on-surface">
                        <MapPin className="size-3.5" />
                        {m.place}
                      </p>
                    )}
                  </div>
                  {canDelete(m.author.id) && <DeleteMemoryButton tripId={trip.id} memoryId={m.id} />}
                </header>
                <p className="text-body-md whitespace-pre-line text-on-surface-variant">{m.body}</p>
                {m.photos.length > 0 && <PhotoGrid tripId={trip.id} photos={m.photos} canDelete={canDelete} />}
                <footer className="flex flex-wrap items-center justify-between gap-space-sm border-t border-outline-variant/40 pt-space-sm">
                  <span className="text-label-sm font-normal text-secondary">— {m.author.name}</span>
                  {uploads && (
                    <PhotoUploadButton variant="ghost" size="sm" label="Add photos to this memory" fields={{ kind: "photo", tripId: trip.id, memoryId: m.id }} />
                  )}
                </footer>
              </article>
            </li>
          ))}
        </ol>
      )}

      {loosePhotos.length > 0 && (
        <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
          <h2 className="text-title-md text-on-surface">Trip photos</h2>
          <PhotoGrid tripId={trip.id} photos={loosePhotos} canDelete={canDelete} />
          <p className="text-label-sm font-normal text-secondary">Last added {formatDate(loosePhotos.at(-1)!.createdAt)}</p>
        </section>
      )}
    </div>
  );
}

function PhotoGrid({ tripId, photos, canDelete }: { tripId: string; photos: Photo[]; canDelete: (ownerId: string) => boolean }) {
  return (
    <div className="grid grid-cols-2 gap-space-sm sm:grid-cols-3">
      {photos.map((p) => (
        <div key={p.id} className="group relative aspect-square overflow-hidden rounded-2xl bg-surface-container-low">
          <a href={mediaUrl(p.key)!} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element -- private media served via /api/media redirects */}
            <img src={mediaUrl(p.key)!} alt="" loading="lazy" className="size-full object-cover transition-transform group-hover:scale-105" />
          </a>
          {canDelete(p.uploaderId) && <DeletePhotoButton tripId={tripId} photoId={p.id} />}
        </div>
      ))}
    </div>
  );
}
