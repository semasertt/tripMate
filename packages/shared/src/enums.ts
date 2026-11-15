// Domain enums shared by web, mobile and the database schema.
// Keep these as the single source of truth: packages/db builds pgEnums from them.

export const TRIP_VISIBILITIES = ["public", "private"] as const;
export type TripVisibility = (typeof TRIP_VISIBILITIES)[number];

export const TRIP_STATUSES = ["planning", "confirmed", "completed", "cancelled"] as const;
export type TripStatus = (typeof TRIP_STATUSES)[number];

export const DATE_MODES = ["exact", "flexible"] as const;
export type DateMode = (typeof DATE_MODES)[number];

export const DURATION_WINDOWS = ["day_trip", "weekend", "short", "long"] as const;
export type DurationWindow = (typeof DURATION_WINDOWS)[number];

export const BUDGET_STYLES = ["low", "balanced", "comfort"] as const;
export type BudgetStyle = (typeof BUDGET_STYLES)[number];

export const TRAVEL_STYLES = [
  "budget_traveler",
  "culture_museums",
  "food_street_eats",
  "flea_markets_vintage",
  "nightlife",
  "nature_walk",
  "photography",
] as const;
export type TravelStyle = (typeof TRAVEL_STYLES)[number];

export const GROUP_PREFERENCES = ["everyone", "women_only", "men_only"] as const;
export type GroupPreference = (typeof GROUP_PREFERENCES)[number];

export const MEMBER_ROLES = ["host", "member"] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export const APPLICATION_STATUSES = ["pending", "accepted", "rejected", "withdrawn"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const TRANSPORT_MODES = ["bus", "train", "flight", "car", "ferry", "other"] as const;
export type TransportMode = (typeof TRANSPORT_MODES)[number];

export const BOOKING_STATUSES = ["idea", "reserved", "booked"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const EXPENSE_CATEGORIES = ["transport", "accommodation", "activities_food", "other"] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

// Only used to enforce women-only / men-only trips; never shown publicly.
export const GENDERS = ["woman", "man", "non_binary", "prefer_not_to_say"] as const;
export type Gender = (typeof GENDERS)[number];

export const CURRENCIES = ["EUR", "PLN", "CZK", "HUF", "DKK", "SEK", "CHF", "GBP"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const REPORT_REASONS = ["harassment", "fake_profile", "spam", "inappropriate", "safety", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATUSES = ["open", "resolved"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];
