"use client";

import { ArrowRight, Check, Info, Lock, MapPin, Minus, Navigation, Plus, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import {
  BUDGET_STYLE_LABELS,
  BUDGET_STYLES,
  CURRENCIES,
  DURATION_WINDOW_LABELS,
  DURATION_WINDOWS,
  GROUP_PREFERENCE_LABELS,
  GROUP_PREFERENCES,
  TRAVEL_STYLE_LABELS,
  TRAVEL_STYLES,
  type DateMode,
  type TripVisibility,
} from "@tripmate/shared";
import { FormAlert } from "@/components/form-alert";
import { FormField } from "@/components/form-field";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ChipInput } from "@/components/ui/chip";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { initialActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";
import { saveTripAction } from "./actions";

export type TripFormDefaults = {
  visibility: TripVisibility;
  title: string;
  destination: string;
  departureCity: string;
  dateMode: DateMode;
  startDate: string;
  endDate: string;
  targetMonth: string;
  durationWindow: string;
  budgetStyle: string;
  budgetTarget: string;
  currency: string;
  travelStyles: string[];
  buddiesWantedMin: number;
  buddiesWantedMax: number;
  groupPreference: string;
  vibeDescription: string;
};

export function TripForm({ tripId, defaults, cancelHref }: { tripId: string | null; defaults: TripFormDefaults; cancelHref: string }) {
  const [state, formAction, pending] = useActionState(saveTripAction.bind(null, tripId), initialActionState);
  const errors = state.fieldErrors ?? {};
  const v = { ...defaults, ...(state.values as Partial<TripFormDefaults> | undefined) };

  const [visibility, setVisibility] = useState<TripVisibility>(defaults.visibility);
  const [dateMode, setDateMode] = useState<DateMode>(defaults.dateMode);
  const [title, setTitle] = useState(defaults.title);
  const [vibe, setVibe] = useState(defaults.vibeDescription);
  const [buddies, setBuddies] = useState({ min: defaults.buddiesWantedMin, max: defaults.buddiesWantedMax });
  const isPublic = visibility === "public";

  const err = (key: string) => errors[key];
  const invalid = (key: string) => ({ "aria-invalid": !!errors[key], "aria-describedby": `${key}-message` });

  return (
    <form action={formAction} className="flex flex-col gap-space-lg" noValidate>
      <input type="hidden" name="visibility" value={visibility} />
      <input type="hidden" name="dateMode" value={dateMode} />

      {/* Visibility */}
      <div className="grid gap-space-md md:grid-cols-2">
        <VisibilityCard
          selected={isPublic}
          onSelect={() => setVisibility("public")}
          icon={<Users className="size-5" />}
          badge="Public Trip"
          title="Find Travel Buddies"
          body="Share your travel idea with fellow exchange students and connect with compatible companions."
          footer={<><ShieldCheck className="size-3.5" /> Visible to signed-in TripMate students</>}
        />
        <VisibilityCard
          selected={!isPublic}
          onSelect={() => setVisibility("private")}
          icon={<Lock className="size-5" />}
          badge="Private Trip"
          title="Plan a Personal Trip"
          body="Organize transportation, stays and budget for yourself. Nobody else can see it."
          footer={<><Lock className="size-3.5" /> Only you can view</>}
        />
      </div>

      <FormAlert message={state.error} />

      {/* 1. Basics */}
      <Section number={1} title="Basic Trip Details" subtitle="Set the destination and travel timing for your upcoming journey.">
        <FormField id="title" label="Trip title" error={err("title")}>
          <div className="relative">
            <Input
              id="title"
              name="title"
              maxLength={70}
              placeholder="Berlin Weekend & Flea Market Crawl"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="pr-16"
              {...invalid("title")}
            />
            <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-label-sm text-secondary">
              {title.length}/70
            </span>
          </div>
        </FormField>

        <div className="grid gap-space-lg md:grid-cols-2">
          <FormField id="destination" label="Destination city / country" error={err("destination")}>
            <IconInput icon={<MapPin className="size-4" />}>
              <Input id="destination" name="destination" placeholder="Berlin, Germany" defaultValue={v.destination} className="pl-10" {...invalid("destination")} />
            </IconInput>
          </FormField>
          <FormField id="departureCity" label="Departing from" error={err("departureCity")}>
            <IconInput icon={<Navigation className="size-4" />}>
              <Input id="departureCity" name="departureCity" placeholder="Poznań, Poland" defaultValue={v.departureCity} className="pl-10" {...invalid("departureCity")} />
            </IconInput>
          </FormField>
        </div>

        <div className="flex flex-col gap-space-sm">
          <span className="text-label-md text-on-surface">When do you want to travel?</span>
          <div className="flex w-fit rounded-xl bg-surface-container-low p-1">
            {(["exact", "flexible"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setDateMode(mode)}
                aria-pressed={dateMode === mode}
                className={cn(
                  "rounded-lg px-4 py-2 text-label-md transition-colors",
                  dateMode === mode ? "bg-surface-container-lowest text-primary shadow-level-1" : "text-on-surface-variant",
                )}
              >
                {mode === "exact" ? "Exact Dates" : "Flexible Dates"}
              </button>
            ))}
          </div>
          <div className="grid gap-space-md rounded-2xl bg-surface-container-low/60 p-space-md md:grid-cols-2">
            {dateMode === "exact" ? (
              <>
                <FormField id="startDate" label="Start date" error={err("startDate")}>
                  <Input id="startDate" name="startDate" type="date" defaultValue={v.startDate} {...invalid("startDate")} />
                </FormField>
                <FormField id="endDate" label="End date" error={err("endDate")}>
                  <Input id="endDate" name="endDate" type="date" defaultValue={v.endDate} {...invalid("endDate")} />
                </FormField>
              </>
            ) : (
              <>
                <FormField id="targetMonth" label="Target month" error={err("targetMonth")}>
                  <Input id="targetMonth" name="targetMonth" type="month" defaultValue={v.targetMonth} {...invalid("targetMonth")} />
                </FormField>
                <FormField id="durationWindow" label="Duration window" error={err("durationWindow")}>
                  <Select id="durationWindow" name="durationWindow" defaultValue={v.durationWindow} {...invalid("durationWindow")}>
                    <option value="">Choose…</option>
                    {DURATION_WINDOWS.map((d) => (
                      <option key={d} value={d}>
                        {DURATION_WINDOW_LABELS[d]}
                      </option>
                    ))}
                  </Select>
                </FormField>
              </>
            )}
          </div>
        </div>

        <fieldset className="flex flex-col gap-space-sm">
          <legend className="mb-space-sm text-label-md text-on-surface">Estimated budget style</legend>
          <div className="grid gap-space-sm md:grid-cols-3">
            {BUDGET_STYLES.map((b) => (
              <label
                key={b}
                className="flex cursor-pointer items-center gap-space-md rounded-2xl border-[1.5px] border-outline-variant bg-surface-container-lowest p-space-md transition-colors hover:bg-surface-container-low has-checked:border-primary has-checked:bg-surface-container-low has-focus-visible:ring-3 has-focus-visible:ring-primary/20"
              >
                <input type="radio" name="budgetStyle" value={b} defaultChecked={v.budgetStyle === b} className="peer sr-only" />
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-container text-label-sm text-on-surface-variant peer-checked:bg-primary peer-checked:text-on-primary">
                  {BUDGET_STYLE_LABELS[b].symbol}
                </span>
                <span className="flex flex-col">
                  <span className="text-label-md text-on-surface">{BUDGET_STYLE_LABELS[b].label}</span>
                  <span className="text-label-sm font-normal text-secondary">{BUDGET_STYLE_LABELS[b].description}</span>
                </span>
              </label>
            ))}
          </div>
          {err("budgetStyle") && <p className="text-body-sm text-error">Pick a budget style</p>}
        </fieldset>

        <div className="grid gap-space-lg md:grid-cols-[1fr_10rem]">
          <FormField id="budgetTarget" label="Budget per person" optional error={err("budgetTarget")} hint="Used to track spending in the planner">
            <Input id="budgetTarget" name="budgetTarget" type="number" min={0} step="1" inputMode="decimal" placeholder="100" defaultValue={v.budgetTarget} {...invalid("budgetTarget")} />
          </FormField>
          <FormField id="currency" label="Currency">
            <Select id="currency" name="currency" defaultValue={v.currency}>
              {CURRENCIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </FormField>
        </div>
      </Section>

      {/* 2. Styles */}
      <Section number={2} title="Travel Style & Vibe" subtitle="Select tags that describe the energy and expectations of this trip.">
        <div className="flex flex-wrap gap-space-sm">
          {TRAVEL_STYLES.map((s) => (
            <ChipInput key={s} name="travelStyles" value={s} defaultChecked={v.travelStyles.includes(s)}>
              {TRAVEL_STYLE_LABELS[s].emoji} {TRAVEL_STYLE_LABELS[s].label}
            </ChipInput>
          ))}
        </div>
      </Section>

      {/* 3. Buddies (public only) */}
      {isPublic ? (
        <Section
          number={3}
          title="Public Travel Buddies Settings"
          subtitle="Specify who you are looking to travel with and your group dynamic."
          aside={<Badge variant="primary">Public discovery</Badge>}
        >
          <input type="hidden" name="buddiesWantedMin" value={buddies.min} />
          <input type="hidden" name="buddiesWantedMax" value={buddies.max} />
          <div className="grid gap-space-lg md:grid-cols-2">
            <div className="flex flex-col gap-space-sm">
              <span className="text-label-md text-on-surface">How many buddies wanted?</span>
              <div className="flex h-12 items-center justify-between rounded-xl border-[1.5px] border-outline-variant px-1.5">
                <StepButton label="Fewer buddies" disabled={buddies.max <= 1} onClick={() => setBuddies(({ max }) => ({ min: Math.max(1, max - 2), max: max - 1 }))}>
                  <Minus className="size-4" />
                </StepButton>
                <span className="flex items-center gap-space-sm text-label-md text-on-surface">
                  <Users className="size-4 text-primary" />
                  {buddies.min === buddies.max ? buddies.max : `${buddies.min}–${buddies.max}`} travel {buddies.max === 1 ? "buddy" : "buddies"}
                </span>
                <StepButton label="More buddies" disabled={buddies.max >= 10} onClick={() => setBuddies(({ max }) => ({ min: max, max: max + 1 }))}>
                  <Plus className="size-4" />
                </StepButton>
              </div>
              {err("buddiesWantedMax") && <p className="text-body-sm text-error">{err("buddiesWantedMax")?.[0]}</p>}
            </div>

            <fieldset className="flex flex-col gap-space-sm">
              <legend className="mb-space-sm text-label-md text-on-surface">Group preference</legend>
              <div className="grid grid-cols-3 gap-space-sm">
                {GROUP_PREFERENCES.map((g) => (
                  <label
                    key={g}
                    className="flex h-12 cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-outline-variant px-2 text-center text-label-sm text-on-surface-variant transition-colors hover:bg-surface-container-low has-checked:border-primary has-checked:bg-surface-container-low has-checked:text-primary has-focus-visible:ring-3 has-focus-visible:ring-primary/20"
                  >
                    <input type="radio" name="groupPreference" value={g} defaultChecked={v.groupPreference === g} className="sr-only" />
                    {GROUP_PREFERENCE_LABELS[g]}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <FormField id="vibeDescription" label="Short trip vibe description" error={err("vibeDescription")} hint={`${vibe.length}/400 characters`}>
            <Textarea
              id="vibeDescription"
              name="vibeDescription"
              maxLength={400}
              rows={4}
              placeholder="Looking for 2–3 easygoing exchange students to catch the FlixBus from Poznań, explore vintage shops around Kreuzberg and visit Museum Island!"
              value={vibe}
              onChange={(e) => setVibe(e.target.value)}
              {...invalid("vibeDescription")}
            />
          </FormField>

          <p className="flex items-start gap-space-sm rounded-xl border border-primary/15 bg-surface-container-low px-4 py-3 text-body-sm text-on-surface-variant">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-primary">Private by default:</strong> your WhatsApp and Instagram details are never
              shown publicly and are only shared after you accept someone onto your trip.
            </span>
          </p>
        </Section>
      ) : (
        <Section number={3} title="Notes" subtitle="Anything you want to remember about this trip.">
          <Textarea id="vibeDescription" name="vibeDescription" maxLength={400} rows={3} value={vibe} onChange={(e) => setVibe(e.target.value)} placeholder="Ideas, people to ask, things to book…" />
        </Section>
      )}

      <div className="flex flex-col-reverse items-stretch justify-between gap-space-md border-t border-outline-variant/60 pt-space-lg sm:flex-row sm:items-center">
        <p className="flex items-center gap-space-sm text-body-sm text-secondary">
          <Info className="size-4" />
          You can edit dates, plans and buddies anytime.
        </p>
        <div className="flex items-center gap-space-md">
          <Link href={cancelHref} className={buttonVariants({ variant: "ghost", size: "lg" })}>
            Cancel
          </Link>
          <Button type="submit" size="lg" disabled={pending} className="flex-1 sm:flex-none">
            {pending
              ? "Saving…"
              : tripId
                ? "Save changes"
                : isPublic
                  ? "Publish Trip & Find Buddies"
                  : "Create Trip"}
            {!pending && <ArrowRight data-icon="inline-end" />}
          </Button>
        </div>
      </div>
    </form>
  );
}

function VisibilityCard({
  selected,
  onSelect,
  icon,
  badge,
  title,
  body,
  footer,
}: {
  selected: boolean;
  onSelect: () => void;
  icon: ReactNode;
  badge: string;
  title: string;
  body: string;
  footer: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "flex flex-col gap-space-md rounded-3xl border-[1.5px] bg-surface-container-lowest p-space-lg text-left transition-all",
        selected ? "border-primary shadow-level-2" : "border-outline-variant/60 hover:border-outline-variant",
      )}
    >
      <div className="flex items-start justify-between">
        <span className={cn("flex size-11 items-center justify-center rounded-full", selected ? "bg-primary-fixed text-primary" : "bg-surface-container-low text-on-surface-variant")}>
          {icon}
        </span>
        <span className="flex items-center gap-space-sm">
          <Badge variant={selected ? "primary" : "neutral"}>{badge}</Badge>
          <span className={cn("flex size-6 items-center justify-center rounded-full border-2", selected ? "border-primary bg-primary text-on-primary" : "border-outline-variant")}>
            {selected && <Check className="size-3.5" />}
          </span>
        </span>
      </div>
      <span className="text-title-md text-on-surface">{title}</span>
      <span className="text-body-sm text-secondary">{body}</span>
      <span className={cn("flex items-center gap-1.5 border-t border-outline-variant/40 pt-space-sm text-label-sm", selected ? "text-primary" : "text-secondary")}>
        {footer}
      </span>
    </button>
  );
}

function Section({
  number,
  title,
  subtitle,
  aside,
  children,
}: {
  number: number;
  title: string;
  subtitle: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-space-lg rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1 md:p-space-xl">
      <div className="flex items-start justify-between gap-space-md border-b border-outline-variant/40 pb-space-md">
        <div className="flex items-start gap-space-md">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-label-md text-primary">
            {number}
          </span>
          <div>
            <h2 className="text-title-md text-on-surface">{title}</h2>
            <p className="text-body-sm text-secondary">{subtitle}</p>
          </div>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

function IconInput({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-secondary">{icon}</span>
      {children}
    </div>
  );
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-lg bg-surface-container-low text-primary disabled:opacity-40"
    >
      {children}
    </button>
  );
}

