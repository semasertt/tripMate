import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { ServiceError } from "@/server/errors";
import { getTripForEdit } from "@/server/trips";
import { TripForm } from "../../trip-form";

export const metadata: Metadata = { title: "Edit trip" };

export default function EditTripPage({ params }: PageProps<"/trips/[tripId]/edit">) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-space-lg px-margin-mobile py-space-xl md:px-margin">
      <Suspense>
        <EditTrip params={params} />
      </Suspense>
    </div>
  );
}

async function EditTrip({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const user = await requireUser();

  const trip = await getTripForEdit(user.id, tripId).catch((error) => {
    if (error instanceof ServiceError) notFound();
    throw error;
  });

  return (
    <>
      <Link href={`/trips/${trip.id}`} className="flex w-fit items-center gap-1 text-label-sm text-secondary hover:text-primary">
        <ArrowLeft className="size-4" />
        Back to {trip.title}
      </Link>
      <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">Edit trip</h1>
      <TripForm
        tripId={trip.id}
        cancelHref={`/trips/${trip.id}`}
        defaults={{
          visibility: trip.visibility,
          title: trip.title,
          destination: trip.destination,
          departureCity: trip.departureCity,
          dateMode: trip.dateMode,
          startDate: trip.startDate ?? "",
          endDate: trip.endDate ?? "",
          targetMonth: trip.targetMonth ?? "",
          durationWindow: trip.durationWindow ?? "",
          budgetStyle: trip.budgetStyle,
          budgetTarget: trip.budgetTarget?.toString() ?? "",
          currency: trip.currency,
          travelStyles: trip.travelStyles,
          buddiesWantedMin: trip.buddiesWantedMin ?? trip.buddiesWantedMax ?? 2,
          buddiesWantedMax: trip.buddiesWantedMax ?? 3,
          groupPreference: trip.groupPreference,
          vibeDescription: trip.vibeDescription ?? "",
        }}
      />
    </>
  );
}
