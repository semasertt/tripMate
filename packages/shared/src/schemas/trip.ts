import { z } from "zod";
import {
  BUDGET_STYLES,
  DATE_MODES,
  DURATION_WINDOWS,
  GROUP_PREFERENCES,
  TRAVEL_STYLES,
  TRIP_VISIBILITIES,
} from "../enums";

// Mirrors the "Create a New Trip" flow in the design template.
export const createTripSchema = z
  .object({
    visibility: z.enum(TRIP_VISIBILITIES),
    title: z.string().trim().min(3).max(70),
    destination: z.string().trim().min(2).max(120),
    departureCity: z.string().trim().min(2).max(120),

    dateMode: z.enum(DATE_MODES),
    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
    targetMonth: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Expected YYYY-MM")
      .optional(),
    durationWindow: z.enum(DURATION_WINDOWS).optional(),

    budgetStyle: z.enum(BUDGET_STYLES),
    budgetTarget: z.number().nonnegative().optional(),
    travelStyles: z.array(z.enum(TRAVEL_STYLES)).max(TRAVEL_STYLES.length).default([]),

    // Only meaningful for public trips.
    buddiesWantedMin: z.number().int().min(1).max(20).optional(),
    buddiesWantedMax: z.number().int().min(1).max(20).optional(),
    groupPreference: z.enum(GROUP_PREFERENCES).default("everyone"),
    vibeDescription: z.string().trim().max(400).optional(),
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

    if (
      trip.buddiesWantedMin !== undefined &&
      trip.buddiesWantedMax !== undefined &&
      trip.buddiesWantedMax < trip.buddiesWantedMin
    ) {
      ctx.addIssue({ code: "custom", path: ["buddiesWantedMax"], message: "Must be at least the minimum" });
    }
  });

export type CreateTripInput = z.input<typeof createTripSchema>;
export type CreateTrip = z.output<typeof createTripSchema>;

export const tripApplicationSchema = z.object({
  tripId: z.string().min(1),
  message: z.string().trim().max(500).optional(),
});

export type TripApplicationInput = z.infer<typeof tripApplicationSchema>;
