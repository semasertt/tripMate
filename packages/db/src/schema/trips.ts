import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import {
  applicationStatus,
  bookingStatus,
  budgetStyle,
  dateMode,
  durationWindow,
  expenseCategory,
  gender,
  groupPreference,
  memberRole,
  transportMode,
  travelStyle,
  tripStatus,
  tripVisibility,
} from "./enums";

const money = (name: string) => numeric(name, { precision: 10, scale: 2, mode: "number" });

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// Exchange-student profile, kept separate from the Better Auth user table.
export const profile = pgTable("profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  university: text("university"),
  homeCity: text("home_city"),
  country: text("country"),
  bio: text("bio"),
  travelStyles: travelStyle("travel_styles").array().notNull().default([]),
  // Private: only used to check women-only / men-only trips.
  gender: gender("gender"),
  // Shared only with people on an accepted trip together.
  instagram: text("instagram"),
  whatsapp: text("whatsapp"),
  studentVerifiedAt: timestamp("student_verified_at", { withTimezone: true }),
  ...timestamps,
});

export const trip = pgTable(
  "trip",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    hostId: text("host_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    visibility: tripVisibility("visibility").notNull(),
    status: tripStatus("status").notNull().default("planning"),

    title: text("title").notNull(),
    destination: text("destination").notNull(),
    departureCity: text("departure_city").notNull(),
    coverImageKey: text("cover_image_key"),

    dateMode: dateMode("date_mode").notNull(),
    startDate: date("start_date"),
    endDate: date("end_date"),
    targetMonth: text("target_month"), // YYYY-MM, flexible trips only
    durationWindow: durationWindow("duration_window"),

    budgetStyle: budgetStyle("budget_style").notNull(),
    budgetTarget: money("budget_target"),
    currency: text("currency").notNull().default("EUR"),
    travelStyles: travelStyle("travel_styles").array().notNull().default([]),

    buddiesWantedMin: integer("buddies_wanted_min"),
    buddiesWantedMax: integer("buddies_wanted_max"),
    groupPreference: groupPreference("group_preference").notNull().default("everyone"),
    vibeDescription: text("vibe_description"),

    ...timestamps,
  },
  (t) => [
    index("trip_host_id_idx").on(t.hostId),
    index("trip_discovery_idx").on(t.visibility, t.status, t.startDate),
  ],
);

export const tripMember = pgTable(
  "trip_member",
  {
    tripId: uuid("trip_id")
      .notNull()
      .references(() => trip.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: memberRole("role").notNull().default("member"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.tripId, t.userId] }), index("trip_member_user_id_idx").on(t.userId)],
);

export const tripApplication = pgTable(
  "trip_application",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tripId: uuid("trip_id")
      .notNull()
      .references(() => trip.id, { onDelete: "cascade" }),
    applicantId: text("applicant_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    status: applicationStatus("status").notNull().default("pending"),
    message: text("message"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("trip_application_trip_applicant_uq").on(t.tripId, t.applicantId),
    index("trip_application_applicant_id_idx").on(t.applicantId),
  ],
);

export const transport = pgTable(
  "transport",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tripId: uuid("trip_id")
      .notNull()
      .references(() => trip.id, { onDelete: "cascade" }),
    mode: transportMode("mode").notNull(),
    title: text("title").notNull(), // e.g. "FlixBus 1392 (Outbound)"
    fromPlace: text("from_place").notNull(),
    toPlace: text("to_place").notNull(),
    departAt: timestamp("depart_at", { withTimezone: true }),
    arriveAt: timestamp("arrive_at", { withTimezone: true }),
    cost: money("cost"),
    bookingStatus: bookingStatus("booking_status").notNull().default("idea"),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [index("transport_trip_id_idx").on(t.tripId)],
);

export const accommodation = pgTable(
  "accommodation",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tripId: uuid("trip_id")
      .notNull()
      .references(() => trip.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    address: text("address"),
    checkInAt: timestamp("check_in_at", { withTimezone: true }),
    checkOutAt: timestamp("check_out_at", { withTimezone: true }),
    roomInfo: text("room_info"),
    cost: money("cost"),
    bookingStatus: bookingStatus("booking_status").notNull().default("idea"),
    imageKey: text("image_key"),
    notes: text("notes"),
    ...timestamps,
  },
  (t) => [index("accommodation_trip_id_idx").on(t.tripId)],
);

export const activity = pgTable(
  "activity",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tripId: uuid("trip_id")
      .notNull()
      .references(() => trip.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    dayIndex: integer("day_index").notNull(), // 1-based day of the trip
    startTime: time("start_time"),
    estimatedCost: money("estimated_cost"),
    isDone: boolean("is_done").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("activity_trip_id_idx").on(t.tripId, t.dayIndex, t.sortOrder)],
);

export const expense = pgTable(
  "expense",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tripId: uuid("trip_id")
      .notNull()
      .references(() => trip.id, { onDelete: "cascade" }),
    paidById: text("paid_by_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    category: expenseCategory("category").notNull(),
    description: text("description"),
    amount: money("amount").notNull(),
    spentAt: timestamp("spent_at", { withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (t) => [index("expense_trip_id_idx").on(t.tripId)],
);

// "Shared Trip Essentials" checklist on the planner screen.
export const checklistItem = pgTable(
  "checklist_item",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tripId: uuid("trip_id")
      .notNull()
      .references(() => trip.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    isDone: boolean("is_done").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("checklist_item_trip_id_idx").on(t.tripId)],
);
