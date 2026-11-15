import { pgEnum } from "drizzle-orm/pg-core";
import {
  APPLICATION_STATUSES,
  BOOKING_STATUSES,
  BUDGET_STYLES,
  DATE_MODES,
  DURATION_WINDOWS,
  EXPENSE_CATEGORIES,
  GENDERS,
  GROUP_PREFERENCES,
  MEMBER_ROLES,
  REPORT_REASONS,
  REPORT_STATUSES,
  TRANSPORT_MODES,
  TRAVEL_STYLES,
  TRIP_STATUSES,
  TRIP_VISIBILITIES,
} from "@tripmate/shared";

export const tripVisibility = pgEnum("trip_visibility", TRIP_VISIBILITIES);
export const tripStatus = pgEnum("trip_status", TRIP_STATUSES);
export const dateMode = pgEnum("date_mode", DATE_MODES);
export const durationWindow = pgEnum("duration_window", DURATION_WINDOWS);
export const budgetStyle = pgEnum("budget_style", BUDGET_STYLES);
export const travelStyle = pgEnum("travel_style", TRAVEL_STYLES);
export const groupPreference = pgEnum("group_preference", GROUP_PREFERENCES);
export const memberRole = pgEnum("member_role", MEMBER_ROLES);
export const applicationStatus = pgEnum("application_status", APPLICATION_STATUSES);
export const transportMode = pgEnum("transport_mode", TRANSPORT_MODES);
export const bookingStatus = pgEnum("booking_status", BOOKING_STATUSES);
export const expenseCategory = pgEnum("expense_category", EXPENSE_CATEGORIES);
export const gender = pgEnum("gender", GENDERS);
export const reportReason = pgEnum("report_reason", REPORT_REASONS);
export const reportStatus = pgEnum("report_status", REPORT_STATUSES);
