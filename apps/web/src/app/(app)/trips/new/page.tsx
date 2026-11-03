import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { getProfile } from "@/server/profile";
import { TripForm, type TripFormDefaults } from "../trip-form";

export const metadata: Metadata = { title: "Create a New Trip" };

export default function NewTripPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-space-lg px-margin-mobile py-space-xl md:px-margin">
      <Link href="/trips" className="flex w-fit items-center gap-1 text-label-sm text-secondary hover:text-primary">
        <ArrowLeft className="size-4" />
        Back to My Trips
      </Link>
      <div className="flex flex-col gap-space-xs">
        <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">Create a New Trip</h1>
        <p className="text-body-lg text-secondary">Start organizing your next adventure in about a minute.</p>
      </div>
      <Suspense>
        <NewTripForm />
      </Suspense>
    </div>
  );
}

async function NewTripForm() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  if (!profile) redirect("/profile/edit");

  const defaults: TripFormDefaults = {
    visibility: "public",
    title: "",
    destination: "",
    departureCity: profile.homeCity ?? "",
    dateMode: "flexible",
    startDate: "",
    endDate: "",
    targetMonth: "",
    durationWindow: "weekend",
    budgetStyle: "low",
    budgetTarget: "",
    currency: "EUR",
    travelStyles: [],
    buddiesWantedMin: 2,
    buddiesWantedMax: 3,
    groupPreference: "everyone",
    vibeDescription: "",
  };

  return <TripForm tripId={null} defaults={defaults} cancelHref="/trips" />;
}
