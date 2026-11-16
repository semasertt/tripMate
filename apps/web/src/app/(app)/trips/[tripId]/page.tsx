import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { getTripView } from "@/server/trip-view";
import { Planner, type PlannerTab } from "./planner";
import { TripDetails } from "./trip-details";

export default function TripPage({ params, searchParams }: PageProps<"/trips/[tripId]">) {
  return (
    <Suspense fallback={<TripSkeleton />}>
      <Trip params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Trip({
  params,
  searchParams,
}: {
  params: Promise<{ tripId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ tripId }, query, user] = await Promise.all([params, searchParams, requireUser()]);
  const view = await getTripView(tripId, user.id);
  if (!view) notFound();

  // Members get the planner; everyone else sees the public trip page with the apply flow.
  if (!view.role) return <TripDetails view={view} viewerId={user.id} />;

  const tabs: PlannerTab[] = ["budget", "buddies", "journal"];
  const tab = tabs.find((t) => t === query.tab) ?? "overview";
  return <Planner view={view} tab={tab} viewerId={user.id} />;
}

function TripSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-space-lg px-margin-mobile py-space-lg md:px-margin">
      <div className="h-72 animate-pulse rounded-3xl bg-surface-container-low" />
      <div className="grid gap-space-lg lg:grid-cols-[1fr_22rem] [&>*]:min-w-0">
        <div className="h-96 animate-pulse rounded-3xl bg-surface-container-low" />
        <div className="h-96 animate-pulse rounded-3xl bg-surface-container-low" />
      </div>
    </div>
  );
}
