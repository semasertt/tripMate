import { ArrowUpDown, CalendarDays, Flag, MapPin, Navigation, Search, Users, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  BUDGET_STYLE_LABELS,
  BUDGET_STYLES,
  DURATION_WINDOWS,
  GROUP_PREFERENCES,
  TRAVEL_STYLE_LABELS,
  TRAVEL_STYLES,
  type BudgetStyle,
  type DurationWindow,
  type GroupPreference,
  type TravelStyle,
} from "@tripmate/shared";
import { TripCard } from "@/components/trip-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatMonth } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { listPublicTrips, type ExploreFilters } from "@/server/trips";

export const metadata: Metadata = { title: "Explore Trips" };

const QUICK_DEPARTURES = ["Poznań", "Berlin", "Warsaw", "Prague", "Kraków"];

type Params = Record<string, string | string[] | undefined>;

const pick = <T extends string>(value: unknown, allowed: readonly T[]) =>
  typeof value === "string" && (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim().slice(0, 80) : undefined);

function parseFilters(params: Params): ExploreFilters {
  return {
    q: text(params.q),
    from: text(params.from),
    month: typeof params.month === "string" && /^\d{4}-\d{2}$/.test(params.month) ? params.month : undefined,
    budget: pick<BudgetStyle>(params.budget, BUDGET_STYLES),
    group: pick<GroupPreference>(params.group, GROUP_PREFERENCES),
    duration: pick<DurationWindow>(params.duration, DURATION_WINDOWS),
    style: pick<TravelStyle>(params.style, TRAVEL_STYLES),
    sort: params.sort === "recent" ? "recent" : "upcoming",
  };
}

// Link that sets (or clears, when already set) one filter while keeping the others.
function toggleHref(filters: ExploreFilters, key: keyof ExploreFilters, value: string) {
  const next = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v && !(k === "sort" && v === "upcoming")) next.set(k, v);
  if (filters[key] === value) next.delete(key);
  else next.set(key, value);
  const query = next.toString();
  return query ? `/explore?${query}` : "/explore";
}

function nextMonths(count: number) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() + i, 1));
    return d.toISOString().slice(0, 7);
  });
}

export default function ExplorePage({ searchParams }: PageProps<"/explore">) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-space-xl px-margin-mobile py-space-xl md:px-margin">
      <div className="flex flex-col justify-between gap-space-lg lg:flex-row lg:items-end">
        <div className="flex flex-col gap-space-sm">
          <Badge variant="primary" className="px-3 py-1">
            <Users />
            Travel Community
          </Badge>
          <h1 className="text-headline-lg-mobile text-on-surface md:text-display-lg">Explore Trips</h1>
          <p className="text-body-lg text-secondary">
            Find your next adventure and the people to share it with across Europe.
          </p>
        </div>
        <div className="flex items-center gap-space-md rounded-2xl border border-outline-variant/60 bg-surface-container-low/60 p-space-md">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
            <Flag className="size-5" />
          </span>
          <div>
            <p className="text-label-md text-on-surface">Can&apos;t find your destination?</p>
            <p className="text-body-sm text-secondary">Create your own trip in a minute.</p>
          </div>
          <Link href="/trips/new" className={buttonVariants({ size: "sm" })}>
            Create
          </Link>
        </div>
      </div>

      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Params> }) {
  const user = await requireUser();
  const filters = parseFilters(await searchParams);
  const trips = await listPublicTrips({ ...filters, viewerId: user.id });

  const chips: { key: keyof ExploreFilters; value: string; label: string }[] = [
    { key: "budget", value: "low", label: "🎒 Low budget" },
    { key: "group", value: "women_only", label: "👭 Women only" },
    { key: "group", value: "everyone", label: "🌍 Everyone welcome" },
    { key: "duration", value: "weekend", label: "⏳ Weekend trips (2–3 days)" },
    { key: "style", value: "culture_museums", label: `${TRAVEL_STYLE_LABELS.culture_museums.emoji} Culture & Museums` },
    { key: "style", value: "nature_walk", label: `${TRAVEL_STYLE_LABELS.nature_walk.emoji} Nature & Hiking` },
    { key: "style", value: "nightlife", label: `${TRAVEL_STYLE_LABELS.nightlife.emoji} Nightlife` },
  ];
  const hasFilters = Object.entries(filters).some(([k, v]) => v && k !== "sort");

  return (
    <>
      <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-md shadow-level-1 md:p-space-lg">
        <form action="/explore" className="grid gap-space-sm md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
          {filters.sort === "recent" && <input type="hidden" name="sort" value="recent" />}
          {filters.style && <input type="hidden" name="style" value={filters.style} />}
          {filters.group && <input type="hidden" name="group" value={filters.group} />}
          {filters.duration && <input type="hidden" name="duration" value={filters.duration} />}

          <FilterBox icon={MapPin} label="Destination">
            <input name="q" defaultValue={filters.q} placeholder="Amsterdam, Berlin, Prague…" className={fieldClass} />
          </FilterBox>
          <FilterBox icon={Navigation} label="Leaving from">
            <input name="from" defaultValue={filters.from} placeholder="Any city" className={fieldClass} />
          </FilterBox>
          <FilterBox icon={CalendarDays} label="When">
            <select name="month" defaultValue={filters.month ?? ""} className={fieldClass}>
              <option value="">Any time</option>
              {nextMonths(12).map((m) => (
                <option key={m} value={m}>
                  {formatMonth(m)}
                </option>
              ))}
            </select>
          </FilterBox>
          <FilterBox icon={Wallet} label="Budget">
            <select name="budget" defaultValue={filters.budget ?? ""} className={fieldClass}>
              <option value="">All budgets</option>
              {BUDGET_STYLES.map((b) => (
                <option key={b} value={b}>
                  {BUDGET_STYLE_LABELS[b].label}
                </option>
              ))}
            </select>
          </FilterBox>
          <button type="submit" className={buttonVariants({ size: "lg", className: "h-full min-h-12" })}>
            <Search data-icon="inline-start" />
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-space-sm border-y border-outline-variant/40 py-space-sm">
          <span className="text-label-sm text-secondary">Quick departures:</span>
          {QUICK_DEPARTURES.map((city) => (
            <Link
              key={city}
              href={toggleHref(filters, "from", city)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-label-sm transition-colors",
                filters.from === city ? "bg-primary-fixed text-primary" : "text-on-surface-variant hover:bg-surface-container-low",
              )}
            >
              {city}
            </Link>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-space-md lg:flex-row lg:items-center">
          <div className="flex flex-wrap gap-space-sm">
            <Link href="/explore" className={chipClass(!hasFilters)}>
              ✨ All trips{!hasFilters && ` (${trips.length})`}
            </Link>
            {chips.map((chip) => (
              <Link
                key={`${chip.key}-${chip.value}`}
                href={toggleHref(filters, chip.key, chip.value)}
                className={chipClass(filters[chip.key] === chip.value)}
              >
                {chip.label}
              </Link>
            ))}
          </div>
          <div className="flex w-fit items-center gap-1 rounded-xl border border-outline-variant/60 p-1 text-label-sm">
            <ArrowUpDown className="mx-1.5 size-3.5 text-secondary" />
            <span className="mr-1 text-secondary">Sort:</span>
            {(["upcoming", "recent"] as const).map((sort) => (
              <Link
                key={sort}
                href={sort === filters.sort ? "#" : toggleHref({ ...filters, sort: undefined }, "sort", sort)}
                className={cn(
                  "rounded-lg px-2.5 py-1.5",
                  filters.sort === sort ? "bg-surface-container-low text-primary" : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                {sort === "upcoming" ? "Upcoming departure" : "Recently added"}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {trips.length > 0 ? (
        <div className="grid gap-gutter-mobile sm:grid-cols-2 md:gap-gutter lg:grid-cols-3">
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-space-md rounded-3xl border border-dashed border-outline-variant px-space-lg py-space-xl text-center">
          <h2 className="text-title-md text-on-surface">{hasFilters ? "No trips match these filters" : "No open trips yet"}</h2>
          <p className="max-w-md text-body-sm text-secondary">
            {hasFilters
              ? "Try another month or fewer filters — or post the trip yourself and let others find you."
              : "Be the first: post a trip and let other travellers join you."}
          </p>
          <div className="flex flex-wrap justify-center gap-space-sm">
            {hasFilters && (
              <Link href="/explore" className={buttonVariants({ variant: "subtle" })}>
                Clear filters
              </Link>
            )}
            <Link href="/trips/new" className={buttonVariants()}>
              Create a trip
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

const fieldClass =
  "w-full truncate bg-transparent text-body-md font-medium text-on-surface outline-none placeholder:font-normal placeholder:text-outline";

const chipClass = (active: boolean) =>
  cn(
    "inline-flex h-9 items-center rounded-full border px-3.5 text-label-md font-medium transition-colors",
    active
      ? "border-primary bg-surface-container-low text-primary"
      : "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
  );

function FilterBox({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof MapPin;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-space-md rounded-2xl border-[1.5px] border-outline-variant/70 px-4 py-2.5 transition-colors focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15">
      <Icon className="size-5 shrink-0 text-secondary" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-label-sm font-medium text-secondary">{label}</span>
        {children}
      </span>
    </label>
  );
}

function ResultsSkeleton() {
  return (
    <div className="flex flex-col gap-space-xl">
      <div className="h-48 animate-pulse rounded-3xl bg-surface-container-low" />
      <div className="grid gap-gutter sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-96 animate-pulse rounded-3xl bg-surface-container-low" />
        ))}
      </div>
    </div>
  );
}
