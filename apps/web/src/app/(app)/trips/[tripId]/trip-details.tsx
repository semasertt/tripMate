import {
  BedDouble,
  Bus,
  CalendarDays,
  Check,
  GraduationCap,
  Home,
  Lightbulb,
  MapPin,
  MessageSquareText,
  Navigation,
  PiggyBank,
  Route,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import {
  BUDGET_STYLE_LABELS,
  GROUP_PREFERENCE_LABELS,
  TRAVEL_STYLE_LABELS,
  TRIP_STATUS_LABELS,
} from "@tripmate/shared";
import { Avatar } from "@/components/avatar";
import { TripCover } from "@/components/trip-cover";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDate, formatMoney, formatTripDates, formatTripLength, pluralize } from "@/lib/format";
import { getProfile } from "@/server/profile";
import { getTripPlan, type TripView } from "@/server/trip-view";
import { ReportDialog } from "@/components/safety-menu";
import { ApplyCard } from "./apply-card";

// What a non-member sees on a public trip (design: "Trip Details & Apply Flow").
export async function TripDetails({ view, viewerId }: { view: TripView; viewerId: string }) {
  const { trip, host, members } = view;
  const [plan, viewerProfile] = await Promise.all([getTripPlan(trip.id), getProfile(viewerId)]);
  const buddies = members.filter((m) => m.role === "member");
  const open = trip.status === "planning" || trip.status === "confirmed";
  const openSlots = trip.buddiesWantedMax ? Math.max(0, trip.buddiesWantedMax - buddies.length) : 0;
  const hostJoined = members.find((m) => m.role === "host")?.joinedAt;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-space-lg px-margin-mobile py-space-lg md:px-margin">
      <nav className="flex flex-wrap items-center gap-1 text-label-sm text-secondary">
        <Link href="/explore" className="hover:text-primary">
          Explore Trips
        </Link>
        <span>›</span>
        <span>{trip.destination}</span>
      </nav>

      <TripCover destination={trip.destination} priority sizes="100vw" className="aspect-[16/9] rounded-3xl md:aspect-[21/8]" />

      <div className="flex flex-col justify-between gap-space-lg border-b border-outline-variant/60 pb-space-lg lg:flex-row lg:items-end">
        <div className="flex flex-col gap-space-sm">
          <div className="flex flex-wrap gap-space-sm">
            <Badge variant={open ? "success" : "neutral"}>
              {open ? "● Open for applicants" : TRIP_STATUS_LABELS[trip.status]}
            </Badge>
            <Badge variant="primary">{BUDGET_STYLE_LABELS[trip.budgetStyle].label}</Badge>
            <Badge variant="accent">{GROUP_PREFERENCE_LABELS[trip.groupPreference]}</Badge>
          </div>
          <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">{trip.title}</h1>
          <p className="flex flex-wrap items-center gap-x-space-md gap-y-1 text-body-md text-secondary">
            <span className="flex items-center gap-1">
              <MapPin className="size-4" />
              {trip.destination}
            </span>
            <span className="flex items-center gap-1">
              <Navigation className="size-4" />
              Departing from {trip.departureCity}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-space-md rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-space-md shadow-level-1">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary-fixed text-primary">
            <CalendarDays className="size-5" />
          </span>
          <div>
            <p className="text-label-md text-on-surface">{formatTripDates(trip)}</p>
            <p className="text-body-sm text-secondary">Duration: {formatTripLength(trip)}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-space-lg lg:grid-cols-[1fr_22rem] lg:items-start [&>*]:min-w-0">
        <div className="flex flex-col gap-space-lg">
          <Card icon={MessageSquareText} title="Trip Story & Vibe">
            {trip.vibeDescription ? (
              <p className="text-body-md whitespace-pre-line text-on-surface-variant">{trip.vibeDescription}</p>
            ) : (
              <p className="text-body-md text-secondary">The host hasn&apos;t written a description yet.</p>
            )}
            {trip.travelStyles.length > 0 && (
              <div className="flex flex-col gap-space-sm border-t border-outline-variant/40 pt-space-md">
                <p className="text-label-sm tracking-wider text-secondary uppercase">Travel style &amp; interests</p>
                <div className="flex flex-wrap gap-space-sm">
                  {trip.travelStyles.map((s) => (
                    <Badge key={s} variant="primary" className="px-3 py-1">
                      {TRAVEL_STYLE_LABELS[s].emoji} {TRAVEL_STYLE_LABELS[s].label}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {plan.activities.length > 0 && (
            <Card icon={Lightbulb} title="Planned Highlights / Draft Ideas" aside={<Badge variant="primary">Flexible list</Badge>}>
              <p className="text-body-sm text-secondary">Not a rigid itinerary — ideas the group can adapt together.</p>
              <ul className="grid gap-space-sm sm:grid-cols-2">
                {plan.activities.slice(0, 6).map((a) => (
                  <li key={a.id} className="flex gap-space-sm rounded-xl border border-outline-variant/40 bg-surface-container-low/50 p-space-md">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" />
                    <span>
                      <span className="block text-label-md text-on-surface">{a.title}</span>
                      {a.description && <span className="text-body-sm text-secondary">{a.description}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card icon={Route} title="Trip Logistics Overview">
            <Logistic icon={Bus} title="Transport plan">
              {plan.transports.length
                ? plan.transports.map((t) => `${t.title} (${t.fromPlace} → ${t.toPlace})`).join(" · ")
                : "Not decided yet — open to suggestions."}
            </Logistic>
            <Logistic icon={BedDouble} title="Accommodation idea">
              {plan.accommodations.length
                ? plan.accommodations.map((a) => [a.name, a.roomInfo].filter(Boolean).join(", ")).join(" · ")
                : "Not decided yet — open to suggestions."}
            </Logistic>
            <Logistic icon={PiggyBank} title="Estimated budget">
              {trip.budgetTarget
                ? `~${formatMoney(trip.budgetTarget, trip.currency)} per person · ${BUDGET_STYLE_LABELS[trip.budgetStyle].description}`
                : BUDGET_STYLE_LABELS[trip.budgetStyle].description}
            </Logistic>
          </Card>

          <Card title="Confirmed Travelers & Open Slots">
            <div className="grid gap-space-md sm:grid-cols-3">
              {members.map((m) => (
                <Link
                  key={m.person.id}
                  href={`/users/${m.person.id}`}
                  className="flex flex-col items-center gap-1 rounded-2xl bg-surface-container-low/70 p-space-md text-center hover:bg-surface-container-low"
                >
                  <Avatar name={m.person.name} src={m.person.image} size="lg" />
                  <Badge variant={m.role === "host" ? "solid" : "success"} className="-mt-3">
                    {m.role === "host" ? "Host" : "Confirmed"}
                  </Badge>
                  <span className="mt-1 text-label-md text-on-surface">{m.person.name}</span>
                  {m.person.university && <span className="line-clamp-1 text-label-sm font-normal text-secondary">{m.person.university}</span>}
                </Link>
              ))}
              {open &&
                Array.from({ length: Math.min(openSlots, 3) }, (_, i) => (
                  <div
                    key={i}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-outline-variant p-space-md text-center"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full bg-primary-fixed text-primary">
                      <UserPlus className="size-5" />
                    </span>
                    <span className="text-label-md text-on-surface">This could be you</span>
                    <span className="text-label-sm font-normal text-secondary">{pluralize(openSlots, "slot")} remaining</span>
                  </div>
                ))}
            </div>
          </Card>
        </div>

        <aside className="flex flex-col gap-space-lg">
          <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
            <p className="text-label-sm tracking-wider text-secondary uppercase">Trip organizer</p>
            <div className="flex items-center gap-space-md">
              <Avatar name={host.name} src={host.image} size="lg" />
              <div>
                <p className="text-title-md text-on-surface">{host.name}</p>
                {host.university && (
                  <p className="flex items-center gap-1 text-body-sm text-secondary">
                    <GraduationCap className="size-3.5" />
                    {host.university}
                  </p>
                )}
                {host.country && (
                  <p className="flex items-center gap-1 text-body-sm text-secondary">
                    <Home className="size-3.5" />
                    From {host.country}
                  </p>
                )}
              </div>
            </div>
            {host.bio && <p className="rounded-xl bg-surface-container-low px-4 py-3 text-body-sm text-on-surface-variant italic">“{host.bio}”</p>}
            {hostJoined && <p className="text-body-sm text-secondary">Hosting since {formatDate(hostJoined)}</p>}
            <Link href={`/users/${host.id}`} className={buttonVariants({ variant: "outline" })}>
              View host profile
            </Link>
          </section>

          <ApplyCard
            tripId={trip.id}
            hostName={host.name}
            open={open}
            spotsTotal={trip.buddiesWantedMax}
            confirmedNames={buddies.map((b) => b.person.name)}
            application={view.myApplication}
            needsProfile={!viewerProfile}
          />

          <p className="flex items-start gap-space-sm rounded-2xl bg-surface-container-low/70 p-space-md text-body-sm text-on-surface-variant">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            Meet in public places first and trust your instincts. You can always withdraw before the trip.
          </p>
          <div className="flex justify-center">
            <ReportDialog userId={host.id} tripId={trip.id} name={host.name} label="Report this trip" />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Card({
  icon: Icon,
  title,
  aside,
  children,
}: {
  icon?: typeof MapPin;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
      <div className="flex items-center justify-between gap-space-md">
        <h2 className="flex items-center gap-space-sm text-title-md text-on-surface">
          {Icon && <Icon className="size-5 text-primary" />}
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Logistic({ icon: Icon, title, children }: { icon: typeof MapPin; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-space-md rounded-2xl border border-outline-variant/40 bg-surface-container-low/40 p-space-md">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-fixed text-primary">
        <Icon className="size-4" />
      </span>
      <div>
        <p className="text-label-md text-on-surface">{title}</p>
        <p className="text-body-sm text-secondary">{children}</p>
      </div>
    </div>
  );
}
