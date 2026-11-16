import {
  ArrowRight,
  AtSign,
  BedDouble,
  BookOpen,
  Bus,
  Calendar,
  CircleCheck,
  CircleDollarSign,
  ListChecks,
  Luggage,
  MapPin,
  MessageCircle,
  Navigation,
  Pencil,
  PieChart,
  Plane,
  Ship,
  Car,
  TrainFront,
  Trash,
  Users,
  UserPlus,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import {
  BOOKING_STATUS_LABELS,
  BUDGET_STYLE_LABELS,
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  TRAVEL_STYLE_LABELS,
  TRIP_STATUS_LABELS,
  type BookingStatus,
  type ExpenseCategory,
  type TransportMode,
} from "@tripmate/shared";
import { ActionButton } from "@/components/action-button";
import { Avatar } from "@/components/avatar";
import { ProgressBar } from "@/components/progress-bar";
import { TripCover } from "@/components/trip-cover";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  dayLabel,
  formatDate,
  formatDateTime,
  formatMoney,
  formatTime,
  formatTripDates,
  formatTripLength,
  plannerDayCount,
  pluralize,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { getPendingApplications, getTripPlan, type TripPlan, type TripView } from "@/server/trip-view";
import {
  decideApplicationAction,
  deleteAccommodationAction,
  deleteChecklistItemAction,
  deleteExpenseAction,
  deleteTransportAction,
  deleteTripAction,
  leaveTripAction,
  setTripStatusAction,
  toggleChecklistItemAction,
} from "../actions";
import { AccommodationDialog, ActivityDialog, ChecklistDialog, ExpenseDialog, TransportDialog } from "./plan-dialogs";
import { JournalTab } from "./journal";
import { ActivitiesList, ShareButton } from "./planner-client";

export type PlannerTab = "overview" | "budget" | "buddies" | "journal";

const TRANSPORT_ICONS: Record<TransportMode, LucideIcon> = {
  bus: Bus,
  train: TrainFront,
  flight: Plane,
  car: Car,
  ferry: Ship,
  other: Navigation,
};

// Design: "Personal Trip Dashboard & Planner".
export async function Planner({ view, tab, viewerId }: { view: TripView; tab: PlannerTab; viewerId: string }) {
  const { trip, role } = view;
  const isHost = role === "host";
  const [plan, pending] = await Promise.all([
    getTripPlan(trip.id),
    isHost && trip.visibility === "public" ? getPendingApplications(trip.id) : Promise.resolve([]),
  ]);

  const spent = sum(plan.expenses.map((e) => e.amount));
  const buddies = view.members.length;
  const days = Array.from({ length: plannerDayCount(trip) }, (_, i) => ({ index: i + 1, label: dayLabel(trip, i + 1) }));

  const tabs: { id: PlannerTab; label: string; icon: LucideIcon }[] = [
    { id: "overview", label: "Overview & Plan", icon: Calendar },
    {
      id: "budget",
      label: `Budget & Expenses (${formatMoney(spent, trip.currency)}${trip.budgetTarget ? `/${formatMoney(trip.budgetTarget, trip.currency)}` : ""})`,
      icon: Wallet,
    },
    { id: "buddies", label: `Travel Buddies (${buddies})`, icon: Users },
    { id: "journal", label: "Journal & Memories", icon: BookOpen },
  ];

  const heroActions = (trip.visibility === "public" || isHost) && (
    <>
      {trip.visibility === "public" && <ShareButton title={trip.title} />}
      {isHost && (
        <Link href={`/trips/${trip.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          <Pencil data-icon="inline-start" />
          Edit
        </Link>
      )}
      {isHost && trip.status !== "completed" && (
        <ActionButton
          variant="outline"
          size="sm"
          action={setTripStatusAction.bind(null, trip.id, "completed")}
          confirm="Mark this trip as completed? It will move to your past trips."
        >
          <CircleCheck data-icon="inline-start" />
          Mark as Completed
        </ActionButton>
      )}
      {isHost && trip.status === "completed" && (
        <ActionButton variant="outline" size="sm" action={setTripStatusAction.bind(null, trip.id, "planning")}>
          Reopen trip
        </ActionButton>
      )}
      {isHost && pending.length > 0 && (
        <Link
          href={`/trips/${trip.id}?tab=buddies`}
          className={buttonVariants({ variant: "accent", size: "sm", className: "!bg-tertiary-container" })}
        >
          <UserPlus data-icon="inline-start" />
          Manage Applicants ({pending.length})
        </Link>
      )}
    </>
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-space-lg px-margin-mobile py-space-lg md:px-margin">
      <nav className="flex items-center gap-1 text-label-sm text-secondary">
        <Luggage className="size-3.5" />
        <Link href="/trips" className="hover:text-primary">
          My Trips
        </Link>
        <span>›</span>
        <span className="truncate text-on-surface">{trip.title}</span>
      </nav>

      {/* Hero + tabs */}
      <div className="overflow-hidden rounded-3xl border border-outline-variant/60 bg-surface-container-lowest shadow-level-1">
        <TripCover destination={trip.destination} priority sizes="100vw" className="min-h-64 md:min-h-72">
          <div className="absolute inset-x-space-md top-space-md flex flex-wrap items-start justify-between gap-space-sm md:inset-x-space-lg">
            <div className="flex flex-wrap gap-space-sm">
              <Badge variant="overlay" className="text-primary">
                ● {trip.status === "planning" ? "Planning phase" : TRIP_STATUS_LABELS[trip.status]}
              </Badge>
              <Badge variant="overlay">Budget: {BUDGET_STYLE_LABELS[trip.budgetStyle].label}</Badge>
              <Badge variant="overlay">{trip.visibility === "public" ? "Public trip" : "Private trip"}</Badge>
            </div>
            {/* On the photo from md up; below it on phones (see after the cover). */}
            <div className="hidden flex-wrap justify-end gap-space-sm md:flex [&_[data-slot=button]]:bg-surface-container-lowest/95">
              {heroActions}
            </div>
          </div>
          <div className="absolute inset-x-space-md bottom-space-md flex flex-col gap-space-xs text-white md:inset-x-space-lg md:bottom-space-lg">
            <h1 className="text-headline-lg-mobile [text-shadow:0_2px_12px_rgb(0_0_0/0.35)] md:text-display-lg-mobile">{trip.title}</h1>
            <p className="flex flex-wrap items-center gap-x-space-md gap-y-1 text-body-sm">
              <span className="flex items-center gap-1">
                <MapPin className="size-4" />
                {trip.destination}
              </span>
              <span className="flex items-center gap-1">
                <Navigation className="size-4" />
                Departing {trip.departureCity}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="size-4" />
                {formatTripDates(trip)} ({formatTripLength(trip)})
              </span>
            </p>
          </div>
        </TripCover>
        {heroActions && (
          <div className="flex flex-wrap gap-space-sm border-b border-outline-variant/40 px-space-md py-space-sm md:hidden">
            {heroActions}
          </div>
        )}
        <nav className="flex gap-space-lg overflow-x-auto px-space-md md:px-space-lg" aria-label="Trip sections">
          {tabs.map(({ id, label, icon: Icon }) => (
            <Link
              key={id}
              href={id === "overview" ? `/trips/${trip.id}` : `/trips/${trip.id}?tab=${id}`}
              scroll={false}
              aria-current={tab === id ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-space-sm border-b-2 py-space-md text-label-md whitespace-nowrap transition-colors",
                tab === id ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface",
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
      </div>

      {tab === "overview" && <Overview view={view} plan={plan} days={days} spent={spent} pendingCount={pending.length} />}
      {tab === "budget" && <Budget view={view} plan={plan} spent={spent} />}
      {tab === "buddies" && <Buddies view={view} pending={pending} />}
      {tab === "journal" && <JournalTab view={view} viewerId={viewerId} />}
    </div>
  );
}

// --- Overview ------------------------------------------------------------------

function Overview({
  view,
  plan,
  days,
  spent,
  pendingCount,
}: {
  view: TripView;
  plan: TripPlan;
  days: { index: number; label: string }[];
  spent: number;
  pendingCount: number;
}) {
  const { trip } = view;

  return (
    <div className="grid gap-space-lg lg:grid-cols-[1fr_22rem] lg:items-start [&>*]:min-w-0">
      <div className="flex flex-col gap-space-lg">
        <Panel icon={Bus} title="Transportation" subtitle="Getting there and back" action={<TransportDialog tripId={trip.id} />}>
          {plan.transports.length === 0 ? (
            <Empty>No transport yet. Add your bus, train or flight.</Empty>
          ) : (
            plan.transports.map((t) => {
              const Icon = TRANSPORT_ICONS[t.mode];
              return (
                <ItemRow key={t.id}>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-space-sm text-title-sm text-on-surface">
                      {t.title}
                      <BookingBadge status={t.bookingStatus} />
                    </p>
                    <p className="text-body-sm text-secondary">
                      {t.fromPlace} → {t.toPlace}
                    </p>
                    {t.departAt && (
                      <p className="text-label-sm font-normal text-secondary">
                        {formatDateTime(t.departAt)}
                        {t.arriveAt && ` – ${formatTime(t.arriveAt)}`}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1 text-right">
                    {t.cost !== null && <p className="text-title-md text-primary">{formatMoney(t.cost, trip.currency)}</p>}
                    {t.notes && <p className="max-w-40 text-label-sm font-normal text-secondary">{t.notes}</p>}
                    <ItemActions>
                      <TransportDialog tripId={trip.id} item={t} />
                      <DeleteButton label={t.title} action={deleteTransportAction.bind(null, trip.id, t.id)} />
                    </ItemActions>
                  </div>
                </ItemRow>
              );
            })
          )}
        </Panel>

        <Panel icon={BedDouble} title="Accommodation" subtitle="Where you'll sleep" action={<AccommodationDialog tripId={trip.id} />}>
          {plan.accommodations.length === 0 ? (
            <Empty>No stay yet. Add a hostel, hotel or apartment.</Empty>
          ) : (
            plan.accommodations.map((a) => (
              <ItemRow key={a.id} className="flex-col sm:flex-row">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-space-sm text-title-sm text-on-surface">
                    {a.name}
                    <BookingBadge status={a.bookingStatus} />
                  </p>
                  {a.address && (
                    <p className="flex items-center gap-1 text-body-sm text-secondary">
                      <Navigation className="size-3.5" />
                      {a.address}
                    </p>
                  )}
                  {(a.checkInAt || a.notes) && (
                    <div className="mt-space-sm rounded-xl bg-surface-container-low/70 px-3 py-2 text-label-sm font-normal text-on-surface-variant">
                      {a.checkInAt && (
                        <p>
                          <strong className="font-semibold">Check-in:</strong> {formatDateTime(a.checkInAt)}
                          {a.checkOutAt && (
                            <>
                              {" · "}
                              <strong className="font-semibold">Check-out:</strong> {formatDateTime(a.checkOutAt)}
                            </>
                          )}
                        </p>
                      )}
                      {a.notes && <p>Note: {a.notes}</p>}
                    </div>
                  )}
                  {a.roomInfo && <p className="mt-space-sm text-body-sm text-secondary">{a.roomInfo}</p>}
                </div>
                <div className="flex flex-row items-end justify-between gap-1 sm:flex-col">
                  {a.cost !== null && (
                    <div className="text-right">
                      <p className="text-title-md text-primary">{formatMoney(a.cost, trip.currency)}</p>
                      <p className="text-label-sm font-normal text-secondary">total per person</p>
                    </div>
                  )}
                  <ItemActions>
                    <AccommodationDialog tripId={trip.id} item={a} />
                    <DeleteButton label={a.name} action={deleteAccommodationAction.bind(null, trip.id, a.id)} />
                  </ItemActions>
                </div>
              </ItemRow>
            ))
          )}
        </Panel>

        <Panel
          title="Planned Activities"
          subtitle="Walks, food stops and cultural pit stops"
          action={<ActivityDialog tripId={trip.id} days={days} />}
        >
          <ActivitiesList tripId={trip.id} activities={plan.activities} days={days} currency={trip.currency} />
        </Panel>
      </div>

      <aside className="flex flex-col gap-space-lg">
        <BudgetSummary view={view} plan={plan} spent={spent} compact />

        <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-title-md text-on-surface">Travel Buddies</h2>
              <p className="text-body-sm text-secondary">{pluralize(view.members.length, "traveler")} on this trip</p>
            </div>
            <Link href={`/trips/${trip.id}?tab=buddies`} aria-label="All buddies" className="text-primary">
              <Users className="size-5" />
            </Link>
          </div>
          <ul className="flex flex-col gap-space-md">
            {view.members.map((m) => (
              <li key={m.person.id} className="flex items-center gap-space-md">
                <Avatar name={m.person.name} src={m.person.image} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-label-md text-on-surface">{m.person.name}</p>
                  {m.person.university && <p className="truncate text-label-sm font-normal text-secondary">{m.person.university}</p>}
                </div>
                <Badge variant={m.role === "host" ? "primary" : "success"}>{m.role === "host" ? "Host" : "Confirmed"}</Badge>
              </li>
            ))}
          </ul>
          {pendingCount > 0 && (
            <Link
              href={`/trips/${trip.id}?tab=buddies`}
              className="flex items-center justify-between gap-space-sm rounded-xl border border-tertiary/20 bg-tertiary-fixed/50 px-3 py-2.5 text-label-sm text-tertiary"
            >
              {pluralize(pendingCount, "application")} awaiting review
              <span className="flex items-center gap-1">
                Review
                <ArrowRight className="size-3.5" />
              </span>
            </Link>
          )}
        </section>

        <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="flex items-center gap-space-sm text-title-md text-on-surface">
                <ListChecks className="size-5 text-primary" />
                Shared Trip Essentials
              </h2>
              <p className="text-body-sm text-secondary">Things to check before you leave</p>
            </div>
            <ChecklistDialog tripId={trip.id} />
          </div>
          {plan.checklist.length === 0 ? (
            <p className="text-body-sm text-secondary">Add things like your passport, travel cards or chargers.</p>
          ) : (
            <ul className="flex flex-col gap-space-sm">
              {plan.checklist.map((c) => (
                <li key={c.id} className="group flex items-center gap-space-sm rounded-xl border border-outline-variant/50 px-3 py-2">
                  <ActionButton
                    variant="ghost"
                    size="icon-sm"
                    aria-label={c.isDone ? `Uncheck ${c.label}` : `Check ${c.label}`}
                    action={toggleChecklistItemAction.bind(null, trip.id, c.id)}
                    className={cn(
                      "size-5 rounded-md border-2 p-0",
                      c.isDone ? "border-success bg-success text-white hover:bg-success" : "border-outline-variant",
                    )}
                  >
                    {c.isDone && <CircleCheck className="size-3.5" />}
                  </ActionButton>
                  <span className={cn("flex-1 text-label-md", c.isDone ? "text-secondary line-through" : "text-on-surface")}>
                    {c.label}
                  </span>
                  <DeleteButton label={c.label} action={deleteChecklistItemAction.bind(null, trip.id, c.id)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>
    </div>
  );
}

// --- Budget --------------------------------------------------------------------

function plannedCosts(plan: TripPlan) {
  return {
    transport: sum(plan.transports.map((t) => t.cost ?? 0)),
    accommodation: sum(plan.accommodations.map((a) => a.cost ?? 0)),
    activities: sum(plan.activities.map((a) => a.estimatedCost ?? 0)),
  };
}

function BudgetSummary({ view, plan, spent, compact }: { view: TripView; plan: TripPlan; spent: number; compact?: boolean }) {
  const { trip } = view;
  const planned = plannedCosts(plan);
  const plannedTotal = planned.transport + planned.accommodation + planned.activities;
  const target = trip.budgetTarget ?? plannedTotal;
  const byCategory = Object.fromEntries(
    EXPENSE_CATEGORIES.map((c) => [c, sum(plan.expenses.filter((e) => e.category === c).map((e) => e.amount))]),
  ) as Record<ExpenseCategory, number>;
  const money = (n: number) => formatMoney(n, trip.currency);

  return (
    <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
      <div className="flex items-center justify-between gap-space-sm">
        <h2 className="flex items-center gap-space-sm text-title-md text-on-surface">
          <PieChart className="size-5 text-primary" />
          Trip Budget Progress
        </h2>
        {trip.budgetTarget !== null && <Badge variant="primary">Target: {money(trip.budgetTarget)}</Badge>}
      </div>
      <div className="flex items-end justify-between gap-space-sm">
        <p>
          <span className="text-headline-lg text-on-surface">{money(spent)}</span>{" "}
          <span className="text-body-sm text-secondary">spent</span>
        </p>
        {target > 0 && <p className="text-body-sm text-secondary">of {money(target)} {trip.budgetTarget ? "target" : "planned"}</p>}
      </div>
      {target > 0 && <ProgressBar value={spent} max={target} className="h-2.5" />}
      {target > 0 && (
        <p className="flex items-center gap-1 text-label-sm font-normal text-secondary">
          <CircleDollarSign className="size-3.5 text-primary" />
          {spent <= target ? `${money(target - spent)} left` : `${money(spent - target)} over budget`}
        </p>
      )}

      <div className="flex flex-col gap-space-sm border-t border-outline-variant/40 pt-space-md">
        {EXPENSE_CATEGORIES.map((c) => (
          <div key={c} className="flex flex-col gap-1">
            <div className="flex justify-between text-label-sm">
              <span className="text-on-surface-variant">{EXPENSE_CATEGORY_LABELS[c]}</span>
              <span className="text-on-surface">{byCategory[c] ? money(byCategory[c]) : `${money(0)} recorded`}</span>
            </div>
            <ProgressBar value={byCategory[c]} max={Math.max(spent, 1)} className="h-1" />
          </div>
        ))}
      </div>

      {compact && (
        <div className="grid grid-cols-2 gap-space-sm">
          <ExpenseDialog
            tripId={trip.id}
            currency={trip.currency}
            trigger={
              <Button variant="subtle" size="sm">
                + Quick Expense
              </Button>
            }
          />
          <Link href={`/trips/${trip.id}?tab=budget`} className={buttonVariants({ size: "sm" })}>
            View Breakdown
          </Link>
        </div>
      )}
    </section>
  );
}

function Budget({ view, plan, spent }: { view: TripView; plan: TripPlan; spent: number }) {
  const { trip } = view;
  const planned = plannedCosts(plan);
  const money = (n: number) => formatMoney(n, trip.currency);

  return (
    <div className="grid gap-space-lg lg:grid-cols-[1fr_22rem] lg:items-start [&>*]:min-w-0">
      <Panel
        icon={Wallet}
        title="Expenses"
        subtitle={`What the group has actually spent, in ${trip.currency}`}
        action={<ExpenseDialog tripId={trip.id} currency={trip.currency} />}
      >
        {plan.expenses.length === 0 ? (
          <Empty>No expenses yet. Log what you spend to track the budget.</Empty>
        ) : (
          <ul className="flex flex-col divide-y divide-outline-variant/40">
            {plan.expenses.map((e) => (
              <li key={e.id} className="group flex items-center gap-space-md py-space-sm">
                <Badge>{EXPENSE_CATEGORY_LABELS[e.category]}</Badge>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-label-md text-on-surface">{e.description ?? EXPENSE_CATEGORY_LABELS[e.category]}</p>
                  <p className="text-label-sm font-normal text-secondary">
                    {e.paidBy.name} · {formatDate(e.spentAt)}
                  </p>
                </div>
                <span className="text-title-sm text-on-surface">{money(e.amount)}</span>
                <DeleteButton label="this expense" action={deleteExpenseAction.bind(null, trip.id, e.id)} />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <aside className="flex flex-col gap-space-lg">
        <BudgetSummary view={view} plan={plan} spent={spent} />
        <section className="flex flex-col gap-space-sm rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
          <h2 className="text-title-md text-on-surface">Planned costs per person</h2>
          <p className="text-body-sm text-secondary">From prices you added to transport, stays and activities.</p>
          {[
            ["Transport", planned.transport],
            ["Accommodation", planned.accommodation],
            ["Activities", planned.activities],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between text-label-md">
              <span className="text-on-surface-variant">{label}</span>
              <span className="text-on-surface">{money(value as number)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-outline-variant/40 pt-space-sm text-title-sm">
            <span>Total</span>
            <span className="text-primary">{money(planned.transport + planned.accommodation + planned.activities)}</span>
          </div>
        </section>
      </aside>
    </div>
  );
}

// --- Buddies -------------------------------------------------------------------

function Buddies({ view, pending }: { view: TripView; pending: Awaited<ReturnType<typeof getPendingApplications>> }) {
  const { trip, role } = view;
  const isHost = role === "host";

  return (
    <div className="grid gap-space-lg lg:grid-cols-[1fr_22rem] lg:items-start [&>*]:min-w-0">
      <div className="flex flex-col gap-space-lg">
        {isHost && trip.visibility === "public" && (
          <Panel icon={UserPlus} title="Applications" subtitle="People who want to join. Contacts are shared once you accept.">
            {pending.length === 0 ? (
              <Empty>No pending applications right now.</Empty>
            ) : (
              pending.map((a) => (
                <ItemRow key={a.id} className="flex-col">
                  <div className="flex items-center gap-space-md">
                    <Avatar name={a.person.name} src={a.person.image} size="lg" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/users/${a.person.id}`} className="text-title-sm text-on-surface hover:text-primary">
                        {a.person.name}
                      </Link>
                      <p className="text-body-sm text-secondary">
                        {[a.person.university, a.person.homeCity && `lives in ${a.person.homeCity}`, a.person.country && `from ${a.person.country}`]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <span className="text-label-sm font-normal text-secondary">{formatDate(a.createdAt)}</span>
                  </div>
                  {a.message && (
                    <p className="rounded-xl bg-surface-container-low px-4 py-3 text-body-sm whitespace-pre-line text-on-surface-variant">
                      {a.message}
                    </p>
                  )}
                  {a.person.travelStyles.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {a.person.travelStyles.map((s) => (
                        <Badge key={s}>
                          {TRAVEL_STYLE_LABELS[s].emoji} {TRAVEL_STYLE_LABELS[s].label}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-space-sm">
                    <ActionButton variant="accent" action={decideApplicationAction.bind(null, a.id, true)}>
                      Accept
                    </ActionButton>
                    <ActionButton
                      variant="ghost"
                      action={decideApplicationAction.bind(null, a.id, false)}
                      confirm={`Decline ${a.person.name}'s request?`}
                    >
                      Decline
                    </ActionButton>
                  </div>
                </ItemRow>
              ))
            )}
          </Panel>
        )}

        <Panel icon={Users} title="On this trip" subtitle="Contact details are only visible to people on this trip.">
          {view.members.map((m) => (
            <ItemRow key={m.person.id}>
              <Avatar name={m.person.name} src={m.person.image} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-space-sm text-title-sm text-on-surface">
                  <Link href={`/users/${m.person.id}`} className="hover:text-primary">
                    {m.person.name}
                  </Link>
                  <Badge variant={m.role === "host" ? "primary" : "success"}>{m.role === "host" ? "Host" : "Confirmed"}</Badge>
                </p>
                {m.person.university && <p className="text-body-sm text-secondary">{m.person.university}</p>}
                <div className="mt-space-sm flex flex-wrap gap-space-sm">
                  {m.person.contacts?.instagram && (
                    <a
                      href={`https://instagram.com/${m.person.contacts.instagram}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 rounded-full bg-surface-container-low px-3 py-1 text-label-sm text-primary hover:bg-surface-container"
                    >
                      <AtSign className="size-3.5" />
                      {m.person.contacts.instagram}
                    </a>
                  )}
                  {m.person.contacts?.whatsapp && (
                    <a
                      href={`https://wa.me/${m.person.contacts.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 rounded-full bg-success/12 px-3 py-1 text-label-sm text-[#1f7a5a] hover:bg-success/20"
                    >
                      <MessageCircle className="size-3.5" />
                      {m.person.contacts.whatsapp}
                    </a>
                  )}
                  {!m.person.contacts?.instagram && !m.person.contacts?.whatsapp && (
                    <span className="text-label-sm font-normal text-secondary">No contact details added yet</span>
                  )}
                </div>
              </div>
            </ItemRow>
          ))}
        </Panel>
      </div>

      <aside className="flex flex-col gap-space-lg">
        <section className="flex flex-col gap-space-sm rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
          <h2 className="text-title-md text-on-surface">{isHost ? "Manage trip" : "Your spot"}</h2>
          {isHost ? (
            <>
              <p className="text-body-sm text-secondary">
                {trip.visibility === "public"
                  ? trip.buddiesWantedMax
                    ? `Looking for up to ${pluralize(trip.buddiesWantedMax, "buddy", "buddies")}.`
                    : "Open to buddies."
                  : "This is a private trip. Make it public to find buddies."}
              </p>
              <Link href={`/trips/${trip.id}/edit`} className={buttonVariants({ variant: "outline" })}>
                <Pencil data-icon="inline-start" />
                Edit trip settings
              </Link>
              <ActionButton
                variant="destructive"
                action={deleteTripAction.bind(null, trip.id)}
                confirm="Delete this trip for everyone? This can't be undone."
              >
                <Trash data-icon="inline-start" />
                Delete trip
              </ActionButton>
            </>
          ) : (
            <>
              <p className="text-body-sm text-secondary">Plans changed? You can leave the trip; the host will see the free spot.</p>
              <ActionButton variant="destructive" action={leaveTripAction.bind(null, trip.id)} confirm="Leave this trip?">
                Leave trip
              </ActionButton>
            </>
          )}
        </section>
      </aside>
    </div>
  );
}

// --- Building blocks -------------------------------------------------------------

function Panel({
  icon: Icon,
  title,
  subtitle,
  action,
  children,
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
      <div className="flex items-start justify-between gap-space-md">
        <div className="flex items-start gap-space-md">
          {Icon && (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-container-low text-primary">
              <Icon className="size-4.5" />
            </span>
          )}
          <div>
            <h2 className="text-title-md text-on-surface">{title}</h2>
            {subtitle && <p className="text-body-sm text-secondary">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function ItemRow({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("group flex gap-space-md rounded-2xl border border-outline-variant/50 bg-surface-container-low/30 p-space-md", className)}>
      {children}
    </div>
  );
}

function ItemActions({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex opacity-100 transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
      {children}
    </div>
  );
}

function DeleteButton({ label, action }: { label: string; action: () => Promise<unknown> }) {
  return (
    <ActionButton
      variant="ghost"
      size="icon-sm"
      aria-label={`Delete ${label}`}
      confirm={`Delete ${label}?`}
      action={action as () => Promise<void>}
    >
      <Trash />
    </ActionButton>
  );
}

function BookingBadge({ status }: { status: BookingStatus }) {
  return (
    <Badge variant={status === "booked" ? "primary" : status === "reserved" ? "accent" : "neutral"}>
      {status === "booked" && <CircleCheck />}
      {BOOKING_STATUS_LABELS[status]}
    </Badge>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-outline-variant px-space-md py-space-lg text-center text-body-sm text-secondary">
      {children}
    </p>
  );
}

const sum = (values: number[]) => values.reduce((total, n) => total + n, 0);
