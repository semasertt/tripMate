// Display labels for the domain enums, shared by web and mobile.
import type {
  ApplicationStatus,
  BookingStatus,
  BudgetStyle,
  DurationWindow,
  ExpenseCategory,
  Gender,
  GroupPreference,
  ReportReason,
  TransportMode,
  TravelStyle,
  TripStatus,
} from "./enums";

export const BUDGET_STYLE_LABELS: Record<BudgetStyle, { label: string; description: string; symbol: string }> = {
  low: { label: "Low budget", description: "Hostels, buses, student discounts", symbol: "€" },
  balanced: { label: "Balanced", description: "Shared Airbnbs, casual diners", symbol: "€€" },
  comfort: { label: "Comfort", description: "Private rooms, fast trains, dining out", symbol: "€€€" },
};

export const TRAVEL_STYLE_LABELS: Record<TravelStyle, { label: string; emoji: string }> = {
  budget_traveler: { label: "Budget Traveler", emoji: "🎒" },
  culture_museums: { label: "Culture & Museums", emoji: "🏛️" },
  food_street_eats: { label: "Food & Street Eats", emoji: "🥨" },
  flea_markets_vintage: { label: "Flea Markets & Vintage", emoji: "🛍️" },
  nightlife: { label: "Nightlife", emoji: "🍸" },
  nature_walk: { label: "Nature & Walk", emoji: "🥾" },
  photography: { label: "Photography", emoji: "📷" },
};

export const DURATION_WINDOW_LABELS: Record<DurationWindow, string> = {
  day_trip: "Day trip",
  weekend: "2–3 days (weekend)",
  short: "4–6 days",
  long: "A week or more",
};

export const GROUP_PREFERENCE_LABELS: Record<GroupPreference, string> = {
  everyone: "Everyone welcome",
  women_only: "Women only",
  men_only: "Men only",
};

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  planning: "In planning",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Declined",
  withdrawn: "Withdrawn",
};

export const TRANSPORT_MODE_LABELS: Record<TransportMode, string> = {
  bus: "Bus",
  train: "Train",
  flight: "Flight",
  car: "Car",
  ferry: "Ferry",
  other: "Other",
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  idea: "Idea",
  reserved: "Reserved",
  booked: "Booked",
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  transport: "Transport",
  accommodation: "Accommodation",
  activities_food: "Activities & Food",
  other: "Other",
};

export const GENDER_LABELS: Record<Gender, string> = {
  woman: "Woman",
  man: "Man",
  non_binary: "Non-binary",
  prefer_not_to_say: "Prefer not to say",
};

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  harassment: "Harassment or bullying",
  fake_profile: "Fake profile",
  spam: "Spam or scam",
  inappropriate: "Inappropriate content",
  safety: "I feel unsafe",
  other: "Something else",
};
