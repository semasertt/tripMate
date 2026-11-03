"use client";

import { Pencil, Plus } from "lucide-react";
import type { ReactElement } from "react";
import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUSES,
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  TRANSPORT_MODE_LABELS,
  TRANSPORT_MODES,
} from "@tripmate/shared";
import { FormAlert } from "@/components/form-alert";
import { FormField } from "@/components/form-field";
import { SubmitButton } from "@/components/submit-button";
import { useDialogAction } from "@/components/use-dialog-action";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ActionState } from "@/lib/action-state";
import { toLocalInputValue } from "@/lib/format";
import type { TripPlan } from "@/server/trip-view";
import {
  addChecklistItemAction,
  addExpenseAction,
  saveAccommodationAction,
  saveActivityAction,
  saveTransportAction,
} from "../actions";

type Transport = TripPlan["transports"][number];
type Accommodation = TripPlan["accommodations"][number];
type Activity = TripPlan["activities"][number];

const addTrigger = (label: string) => (
  <Button variant="subtle" size="sm">
    <Plus data-icon="inline-start" />
    {label}
  </Button>
);

const editTrigger = (
  <Button variant="ghost" size="icon-sm" aria-label="Edit">
    <Pencil />
  </Button>
);

// Field helper: shows the error, echoes values typed before a failed submit.
function useField(state: ActionState) {
  const errors = state.fieldErrors ?? {};
  return (name: string) => ({
    error: errors[name],
    input: { id: name, name, "aria-invalid": !!errors[name], "aria-describedby": `${name}-message` },
  });
}

function echo(state: ActionState, name: string, fallback: string) {
  const value = state.values?.[name];
  return typeof value === "string" ? value : fallback;
}

function FormActions({ label }: { label: string }) {
  return (
    <SubmitButton size="lg" pendingLabel="Saving…" className="w-full">
      {label}
    </SubmitButton>
  );
}

// --- Transport -------------------------------------------------------------------

export function TransportDialog({ tripId, item }: { tripId: string; item?: Transport }) {
  const { open, setOpen, state, formAction } = useDialogAction(saveTransportAction.bind(null, tripId, item?.id ?? null));
  const field = useField(state);
  const f = (name: string, fallback: string) => echo(state, name, fallback);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={item ? editTrigger : addTrigger("Add Transport")}
      title={item ? "Edit transport" : "Add transport"}
      description="Buses, trains and flights for this trip."
    >
      <form action={formAction} className="flex flex-col gap-space-md" noValidate>
        <FormAlert message={state.error} />
        <div className="grid gap-space-md sm:grid-cols-[10rem_1fr]">
          <FormField id="mode" label="Type" error={field("mode").error}>
            <Select {...field("mode").input} defaultValue={f("mode", item?.mode ?? "bus")}>
              {TRANSPORT_MODES.map((m) => (
                <option key={m} value={m}>
                  {TRANSPORT_MODE_LABELS[m]}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField id="title" label="Name" error={field("title").error}>
            <Input {...field("title").input} placeholder="FlixBus 1392 (Outbound)" defaultValue={f("title", item?.title ?? "")} />
          </FormField>
        </div>
        <div className="grid gap-space-md sm:grid-cols-2">
          <FormField id="fromPlace" label="From" error={field("fromPlace").error}>
            <Input {...field("fromPlace").input} placeholder="Poznań Główny" defaultValue={f("fromPlace", item?.fromPlace ?? "")} />
          </FormField>
          <FormField id="toPlace" label="To" error={field("toPlace").error}>
            <Input {...field("toPlace").input} placeholder="Berlin ZOB" defaultValue={f("toPlace", item?.toPlace ?? "")} />
          </FormField>
          <FormField id="departAt" label="Departure" optional error={field("departAt").error}>
            <Input {...field("departAt").input} type="datetime-local" defaultValue={f("departAt", toLocalInputValue(item?.departAt ?? null))} />
          </FormField>
          <FormField id="arriveAt" label="Arrival" optional error={field("arriveAt").error}>
            <Input {...field("arriveAt").input} type="datetime-local" defaultValue={f("arriveAt", toLocalInputValue(item?.arriveAt ?? null))} />
          </FormField>
          <FormField id="cost" label="Price per person" optional error={field("cost").error}>
            <Input {...field("cost").input} type="number" min={0} step="0.01" inputMode="decimal" defaultValue={f("cost", item?.cost?.toString() ?? "")} />
          </FormField>
          <FormField id="bookingStatus" label="Status">
            <Select {...field("bookingStatus").input} defaultValue={f("bookingStatus", item?.bookingStatus ?? "idea")}>
              {BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {BOOKING_STATUS_LABELS[s]}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        <FormField id="notes" label="Notes" optional error={field("notes").error}>
          <Input {...field("notes").input} placeholder="Seat 12A · ticket in the app" defaultValue={f("notes", item?.notes ?? "")} />
        </FormField>
        <FormActions label={item ? "Save transport" : "Add transport"} />
      </form>
    </Dialog>
  );
}

// --- Accommodation ---------------------------------------------------------------

export function AccommodationDialog({ tripId, item }: { tripId: string; item?: Accommodation }) {
  const { open, setOpen, state, formAction } = useDialogAction(saveAccommodationAction.bind(null, tripId, item?.id ?? null));
  const field = useField(state);
  const f = (name: string, fallback: string) => echo(state, name, fallback);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={item ? editTrigger : addTrigger("Add Stay")}
      title={item ? "Edit stay" : "Add a stay"}
      description="Hostels, hotels or apartments."
    >
      <form action={formAction} className="flex flex-col gap-space-md" noValidate>
        <FormAlert message={state.error} />
        <FormField id="name" label="Name" error={field("name").error}>
          <Input {...field("name").input} placeholder="Circus Hostel Berlin" defaultValue={f("name", item?.name ?? "")} />
        </FormField>
        <FormField id="address" label="Area or address" optional error={field("address").error}>
          <Input {...field("address").input} placeholder="Mitte / Prenzlauer Berg" defaultValue={f("address", item?.address ?? "")} />
        </FormField>
        <div className="grid gap-space-md sm:grid-cols-2">
          <FormField id="checkInAt" label="Check-in" optional error={field("checkInAt").error}>
            <Input {...field("checkInAt").input} type="datetime-local" defaultValue={f("checkInAt", toLocalInputValue(item?.checkInAt ?? null))} />
          </FormField>
          <FormField id="checkOutAt" label="Check-out" optional error={field("checkOutAt").error}>
            <Input {...field("checkOutAt").input} type="datetime-local" defaultValue={f("checkOutAt", toLocalInputValue(item?.checkOutAt ?? null))} />
          </FormField>
          <FormField id="roomInfo" label="Room" optional error={field("roomInfo").error}>
            <Input {...field("roomInfo").input} placeholder="Shared 4-bed dorm" defaultValue={f("roomInfo", item?.roomInfo ?? "")} />
          </FormField>
          <FormField id="cost" label="Total per person" optional error={field("cost").error}>
            <Input {...field("cost").input} type="number" min={0} step="0.01" inputMode="decimal" defaultValue={f("cost", item?.cost?.toString() ?? "")} />
          </FormField>
        </div>
        <FormField id="bookingStatus" label="Status">
          <Select {...field("bookingStatus").input} defaultValue={f("bookingStatus", item?.bookingStatus ?? "idea")}>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {BOOKING_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="notes" label="Notes" optional error={field("notes").error}>
          <Textarea {...field("notes").input} rows={2} placeholder="Free lockers, breakfast €6 optional" defaultValue={f("notes", item?.notes ?? "")} />
        </FormField>
        <FormActions label={item ? "Save stay" : "Add stay"} />
      </form>
    </Dialog>
  );
}

// --- Activities ------------------------------------------------------------------

export function ActivityDialog({
  tripId,
  item,
  days,
  trigger,
}: {
  tripId: string;
  item?: Activity;
  days: { index: number; label: string }[];
  trigger?: ReactElement;
}) {
  const { open, setOpen, state, formAction } = useDialogAction(saveActivityAction.bind(null, tripId, item?.id ?? null));
  const field = useField(state);
  const f = (name: string, fallback: string) => echo(state, name, fallback);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={trigger ?? (item ? editTrigger : addTrigger("Add Activity"))}
      title={item ? "Edit activity" : "Add an activity"}
      description="Places to see, food to try, things to do."
    >
      <form action={formAction} className="flex flex-col gap-space-md" noValidate>
        <FormAlert message={state.error} />
        <FormField id="title" label="What" error={field("title").error}>
          <Input {...field("title").input} placeholder="East Side Gallery sunset walk" defaultValue={f("title", item?.title ?? "")} />
        </FormField>
        <div className="grid gap-space-md sm:grid-cols-3">
          <FormField id="dayIndex" label="Day" error={field("dayIndex").error}>
            <Select {...field("dayIndex").input} defaultValue={f("dayIndex", String(item?.dayIndex ?? 1))}>
              {days.map((d) => (
                <option key={d.index} value={d.index}>
                  {d.label}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField id="startTime" label="Time" optional error={field("startTime").error}>
            <Input {...field("startTime").input} type="time" defaultValue={f("startTime", item?.startTime?.slice(0, 5) ?? "")} />
          </FormField>
          <FormField id="estimatedCost" label="Cost" optional error={field("estimatedCost").error}>
            <Input {...field("estimatedCost").input} type="number" min={0} step="0.01" inputMode="decimal" placeholder="0 = free" defaultValue={f("estimatedCost", item?.estimatedCost?.toString() ?? "")} />
          </FormField>
        </div>
        <FormField id="description" label="Notes" optional error={field("description").error}>
          <Input {...field("description").input} placeholder="Historic Berlin Wall open-air art walk" defaultValue={f("description", item?.description ?? "")} />
        </FormField>
        <FormActions label={item ? "Save activity" : "Add activity"} />
      </form>
    </Dialog>
  );
}

// --- Expenses --------------------------------------------------------------------

export function ExpenseDialog({ tripId, currency, trigger }: { tripId: string; currency: string; trigger?: ReactElement }) {
  const { open, setOpen, state, formAction } = useDialogAction(addExpenseAction.bind(null, tripId));
  const field = useField(state);
  const f = (name: string, fallback: string) => echo(state, name, fallback);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={trigger ?? addTrigger("Add Expense")}
      title="Add an expense"
      description={`Amounts are in ${currency}.`}
    >
      <form action={formAction} className="flex flex-col gap-space-md" noValidate>
        <FormAlert message={state.error} />
        <div className="grid gap-space-md sm:grid-cols-2">
          <FormField id="amount" label={`Amount (${currency})`} error={field("amount").error}>
            <Input {...field("amount").input} type="number" min={0} step="0.01" inputMode="decimal" autoFocus defaultValue={f("amount", "")} />
          </FormField>
          <FormField id="category" label="Category" error={field("category").error}>
            <Select {...field("category").input} defaultValue={f("category", "activities_food")}>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {EXPENSE_CATEGORY_LABELS[c]}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        <FormField id="description" label="What for" optional error={field("description").error}>
          <Input {...field("description").input} placeholder="Currywurst at Curry 36" defaultValue={f("description", "")} />
        </FormField>
        <FormActions label="Add expense" />
      </form>
    </Dialog>
  );
}

// --- Checklist -------------------------------------------------------------------

export function ChecklistDialog({ tripId }: { tripId: string }) {
  const { open, setOpen, state, formAction } = useDialogAction(addChecklistItemAction.bind(null, tripId));
  const field = useField(state);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="ghost" size="icon-sm" aria-label="Add checklist item">
          <Plus />
        </Button>
      }
      title="Add to checklist"
    >
      <form action={formAction} className="flex flex-col gap-space-md" noValidate>
        <FormField id="label" label="Item" error={field("label").error}>
          <Input {...field("label").input} placeholder="Passport / National ID" autoFocus />
        </FormField>
        <FormActions label="Add item" />
      </form>
    </Dialog>
  );
}
