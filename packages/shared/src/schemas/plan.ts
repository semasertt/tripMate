import { z } from "zod";
import { BOOKING_STATUSES, EXPENSE_CATEGORIES, TRANSPORT_MODES } from "../enums";
import { optionalLocalDateTime, optionalMoney, optionalText } from "./fields";

// Trip planner items. Money is in the trip's currency.

export const transportSchema = z.object({
  mode: z.enum(TRANSPORT_MODES),
  title: z.string().trim().min(2, "Required").max(80),
  fromPlace: z.string().trim().min(2, "Required").max(80),
  toPlace: z.string().trim().min(2, "Required").max(80),
  departAt: optionalLocalDateTime(),
  arriveAt: optionalLocalDateTime(),
  cost: optionalMoney(),
  bookingStatus: z.enum(BOOKING_STATUSES).default("idea"),
  notes: optionalText(200),
});

export type TransportData = z.output<typeof transportSchema>;

export const accommodationSchema = z.object({
  name: z.string().trim().min(2, "Required").max(80),
  address: optionalText(120),
  checkInAt: optionalLocalDateTime(),
  checkOutAt: optionalLocalDateTime(),
  roomInfo: optionalText(80),
  cost: optionalMoney(),
  bookingStatus: z.enum(BOOKING_STATUSES).default("idea"),
  notes: optionalText(200),
});

export type AccommodationData = z.output<typeof accommodationSchema>;

export const activitySchema = z.object({
  title: z.string().trim().min(2, "Required").max(100),
  description: optionalText(200),
  dayIndex: z.coerce.number().int().min(1, "Pick a day").max(60),
  startTime: z.preprocess(
    (v) => v || undefined,
    z
      .string()
      .regex(/^\d{2}:\d{2}$/)
      .optional(),
  ),
  estimatedCost: optionalMoney(),
});

export type ActivityData = z.output<typeof activitySchema>;

export const expenseSchema = z.object({
  category: z.enum(EXPENSE_CATEGORIES),
  description: optionalText(100),
  amount: z.coerce.number().positive("Enter an amount").max(1_000_000),
});

export type ExpenseData = z.output<typeof expenseSchema>;

export const checklistItemSchema = z.object({
  label: z.string().trim().min(1, "Required").max(80),
});

export type ChecklistItemData = z.output<typeof checklistItemSchema>;

export const memorySchema = z.object({
  memoryDate: z.iso.date({ error: "Pick a date" }),
  place: optionalText(80),
  body: z.string().trim().min(1, "Write a few words").max(1000),
});

export type MemoryData = z.output<typeof memorySchema>;
