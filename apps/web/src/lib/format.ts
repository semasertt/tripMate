import { DURATION_WINDOW_LABELS, type DateMode, type DurationWindow } from "@tripmate/shared";

// Dates are calendar dates ("2026-11-20") and planner times are stored as UTC wall-clock
// (see optionalLocalDateTime), so everything is formatted in UTC.

const dayMonthYear = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const shortMonthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const weekdayDateTime = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});
const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export const parseDate = (date: string) => new Date(`${date}T00:00:00Z`);

type TripDates = {
  dateMode: DateMode;
  startDate: string | null;
  endDate: string | null;
  targetMonth: string | null;
  durationWindow: DurationWindow | null;
};

export function formatTripDates(trip: TripDates) {
  if (trip.dateMode === "exact" && trip.startDate && trip.endDate) {
    const start = parseDate(trip.startDate);
    const end = parseDate(trip.endDate);
    if (trip.startDate === trip.endDate) return dayMonthYear.format(start);
    if (start.getUTCFullYear() === end.getUTCFullYear() && start.getUTCMonth() === end.getUTCMonth()) {
      return `${start.getUTCDate()}–${dayMonthYear.format(end)}`;
    }
    return `${dayMonth.format(start)} – ${dayMonthYear.format(end)}`;
  }
  return trip.targetMonth ? `${shortMonthYear.format(parseDate(`${trip.targetMonth}-01`))} · Flexible` : "Flexible dates";
}

export function tripLengthDays(trip: TripDates) {
  if (trip.dateMode === "exact" && trip.startDate && trip.endDate) {
    return Math.round((parseDate(trip.endDate).getTime() - parseDate(trip.startDate).getTime()) / 86_400_000) + 1;
  }
  return null;
}

export function formatTripLength(trip: TripDates) {
  const days = tripLengthDays(trip);
  if (days) return days === 1 ? "1 day" : `${days} days`;
  return trip.durationWindow ? DURATION_WINDOW_LABELS[trip.durationWindow] : "";
}

// How many "Day N" slots the activity planner offers.
export function plannerDayCount(trip: TripDates) {
  const days = tripLengthDays(trip);
  if (days) return Math.min(days, 60);
  return { day_trip: 1, weekend: 3, short: 6, long: 10 }[trip.durationWindow ?? "weekend"];
}

// Label for "Day N": its weekday when the trip has exact dates.
export function dayLabel(trip: TripDates, dayIndex: number) {
  if (trip.dateMode === "exact" && trip.startDate) {
    const date = parseDate(trip.startDate);
    date.setUTCDate(date.getUTCDate() + dayIndex - 1);
    return `Day ${dayIndex} (${date.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })})`;
  }
  return `Day ${dayIndex}`;
}

export const formatMonth = (month: string) => monthYear.format(parseDate(`${month}-01`));
export const formatDateTime = (date: Date) => weekdayDateTime.format(date);
export const formatTime = (date: Date) => time.format(date);
export const formatDate = (date: Date) => dayMonthYear.format(date);
export const formatClock = (value: string) => value.slice(0, 5); // "07:15:00" → "07:15"

// For <input type="datetime-local"> default values.
export const toLocalInputValue = (date: Date | null) => (date ? date.toISOString().slice(0, 16) : "");

export function formatMoney(amount: number, currency: string) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function daysUntil(date: string) {
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((parseDate(date).getTime() - todayUtc) / 86_400_000);
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase();
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

export function pluralize(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

export type TripPhase = "now" | "upcoming" | "past";

// Where a trip sits in time: marked completed or already over → past; exact dates spanning
// today → now. Flexible trips are past once their target month has ended.
export function tripPhase(trip: TripDates & { status: string }, today = new Date().toISOString().slice(0, 10)): TripPhase {
  if (trip.status === "completed") return "past";
  if (trip.dateMode === "exact" && trip.startDate && trip.endDate) {
    if (trip.endDate < today) return "past";
    if (trip.startDate <= today) return "now";
    return "upcoming";
  }
  if (trip.targetMonth && trip.targetMonth < today.slice(0, 7)) return "past";
  return "upcoming";
}
