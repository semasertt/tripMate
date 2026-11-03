import { z } from "zod";
import {
  BUDGET_STYLES,
  CURRENCIES,
  DATE_MODES,
  DURATION_WINDOWS,
  GROUP_PREFERENCES,
  TRAVEL_STYLES,
  TRIP_VISIBILITIES,
} from "../enums";
import { optionalMoney, optionalText } from "./fields";

const optionalInt = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.number().int().min(1).max(20).optional(),
);

// Mirrors the "Create a New Trip" flow in the design template. Also used when editing.
export const tripSchema = z
  .object({
    visibility: z.enum(TRIP_VISIBILITIES),
    title: z.string().trim().min(3, "At least 3 characters").max(70),
    destination: z.string().trim().min(2, "Required").max(120),
    departureCity: z.string().trim().min(2, "Required").max(120),

    dateMode: z.enum(DATE_MODES),
    startDate: optionalText(10).pipe(z.iso.date().optional()),
    endDate: optionalText(10).pipe(z.iso.date().optional()),
    targetMonth: optionalText(7).pipe(
      z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Pick a month")
        .optional(),
    ),
    durationWindow: z.preprocess((v) => v || undefined, z.enum(DURATION_WINDOWS).optional()),

    budgetStyle: z.enum(BUDGET_STYLES),
    budgetTarget: optionalMoney(),
    currency: z.enum(CURRENCIES).default("EUR"),
    travelStyles: z.array(z.enum(TRAVEL_STYLES)).max(TRAVEL_STYLES.length).default([]),

    // Only meaningful for public trips.
    buddiesWantedMin: optionalInt,
    buddiesWantedMax: optionalInt,
    groupPreference: z.enum(GROUP_PREFERENCES).default("everyone"),
    vibeDescription: optionalText(400),
  })
  .superRefine((trip, ctx) => {
    if (trip.dateMode === "exact") {
      if (!trip.startDate) ctx.addIssue({ code: "custom", path: ["startDate"], message: "Required" });
      if (!trip.endDate) ctx.addIssue({ code: "custom", path: ["endDate"], message: "Required" });
      if (trip.startDate && trip.endDate && trip.endDate < trip.startDate) {
        ctx.addIssue({ code: "custom", path: ["endDate"], message: "End date must be after start date" });
      }
    } else {
      if (!trip.targetMonth) ctx.addIssue({ code: "custom", path: ["targetMonth"], message: "Required" });
      if (!trip.durationWindow) ctx.addIssue({ code: "custom", path: ["durationWindow"], message: "Required" });
    }

    if (trip.visibility === "public") {
      if (!trip.buddiesWantedMax) {
        ctx.addIssue({ code: "custom", path: ["buddiesWantedMax"], message: "How many buddies are you looking for?" });
      }
      if (!trip.vibeDescription) {
        ctx.addIssue({ code: "custom", path: ["vibeDescription"], message: "Tell others what the trip is about" });
      }
    }

    if (
      trip.buddiesWantedMin !== undefined &&
      trip.buddiesWantedMax !== undefined &&
      trip.buddiesWantedMax < trip.buddiesWantedMin
    ) {
      ctx.addIssue({ code: "custom", path: ["buddiesWantedMax"], message: "Must be at least the minimum" });
    }
  });

export type TripInput = z.input<typeof tripSchema>;
export type TripData = z.output<typeof tripSchema>;

export const tripApplicationSchema = z.object({
  message: z.string().trim().min(10, "Write a few words about yourself (10+ characters)").max(500),
});

export type TripApplicationInput = z.infer<typeof tripApplicationSchema>;
