"use client";

import { Check, Clock, Share2, Trash } from "lucide-react";
import { useState } from "react";
import { ActionButton } from "@/components/action-button";
import { Button } from "@/components/ui/button";
import { formatClock, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TripPlan } from "@/server/trip-view";
import { deleteActivityAction, toggleActivityAction } from "../actions";
import { ActivityDialog } from "./plan-dialogs";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button variant="outline" size="sm" onClick={share}>
      {copied ? <Check data-icon="inline-start" /> : <Share2 data-icon="inline-start" />}
      {copied ? "Link copied" : "Share Trip"}
    </Button>
  );
}

type Day = { index: number; label: string };

// Design: "Planned Activities" with day filter pills and done checkboxes.
export function ActivitiesList({
  tripId,
  activities,
  days,
  currency,
}: {
  tripId: string;
  activities: TripPlan["activities"];
  days: Day[];
  currency: string;
}) {
  const [day, setDay] = useState<number | null>(null);
  const shown = day ? activities.filter((a) => a.dayIndex === day) : activities;
  const usedDays = days.filter((d) => activities.some((a) => a.dayIndex === d.index));

  return (
    <div className="flex flex-col gap-space-md">
      {activities.length > 0 && (
        <div className="flex flex-wrap gap-space-sm">
          <Pill active={day === null} onClick={() => setDay(null)}>
            All ({activities.length})
          </Pill>
          {usedDays.map((d) => (
            <Pill key={d.index} active={day === d.index} onClick={() => setDay(d.index)}>
              {d.label}
            </Pill>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-outline-variant px-space-md py-space-lg text-center text-body-sm text-secondary">
          No activities yet. Add places to see, food to try and things to do.
        </p>
      ) : (
        <ul className="flex flex-col gap-space-sm">
          {shown.map((a) => (
            <li
              key={a.id}
              className="group flex items-start gap-space-md rounded-2xl border border-outline-variant/50 bg-surface-container-lowest p-space-md"
            >
              <ActionButton
                variant="ghost"
                size="icon-sm"
                aria-label={a.isDone ? "Mark as not done" : "Mark as done"}
                action={toggleActivityAction.bind(null, tripId, a.id)}
                className={cn(
                  "mt-0.5 size-5 rounded-md border-2 p-0",
                  a.isDone ? "border-primary bg-primary text-on-primary hover:bg-primary-container" : "border-outline-variant",
                )}
              >
                {a.isDone && <Check className="size-3.5" />}
              </ActionButton>
              <div className="min-w-0 flex-1">
                <p className={cn("text-label-md text-on-surface", a.isDone && "text-secondary line-through")}>{a.title}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-space-sm gap-y-1 text-label-sm font-normal text-secondary">
                  {a.startTime && (
                    <span className="flex items-center gap-1 rounded-md bg-surface-container-low px-1.5 py-0.5 text-primary">
                      <Clock className="size-3" />
                      {formatClock(a.startTime)}
                    </span>
                  )}
                  <span>{days.find((d) => d.index === a.dayIndex)?.label ?? `Day ${a.dayIndex}`}</span>
                  {a.description && <span>· {a.description}</span>}
                </p>
              </div>
              <span className="text-label-sm text-primary">
                {a.estimatedCost ? formatMoney(a.estimatedCost, currency) : "Free"}
              </span>
              <div className="flex opacity-100 transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
                <ActivityDialog tripId={tripId} item={a} days={days} />
                <ActionButton
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Delete activity"
                  confirm={`Delete "${a.title}"?`}
                  action={deleteActivityAction.bind(null, tripId, a.id)}
                >
                  <Trash />
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1 text-label-sm transition-colors",
        active ? "border-primary bg-surface-container-low text-primary" : "border-outline-variant text-on-surface-variant hover:bg-surface-container-low",
      )}
    >
      {children}
    </button>
  );
}
