import { relations } from "drizzle-orm";
import { user } from "./auth";
import { memory, photo } from "./journal";
import { report } from "./safety";
import {
  accommodation,
  activity,
  checklistItem,
  expense,
  profile,
  transport,
  trip,
  tripApplication,
  tripMember,
} from "./trips";

// For db.query.* relational reads (`with: { ... }`). They add no database constraints.

export const userRelations = relations(user, ({ one }) => ({
  profile: one(profile, { fields: [user.id], references: [profile.userId] }),
}));

export const profileRelations = relations(profile, ({ one }) => ({
  user: one(user, { fields: [profile.userId], references: [user.id] }),
}));

export const tripRelations = relations(trip, ({ one, many }) => ({
  host: one(user, { fields: [trip.hostId], references: [user.id] }),
  members: many(tripMember),
  applications: many(tripApplication),
  transports: many(transport),
  accommodations: many(accommodation),
  activities: many(activity),
  expenses: many(expense),
  checklistItems: many(checklistItem),
  memories: many(memory),
  photos: many(photo),
}));

export const tripMemberRelations = relations(tripMember, ({ one }) => ({
  trip: one(trip, { fields: [tripMember.tripId], references: [trip.id] }),
  user: one(user, { fields: [tripMember.userId], references: [user.id] }),
}));

export const tripApplicationRelations = relations(tripApplication, ({ one }) => ({
  trip: one(trip, { fields: [tripApplication.tripId], references: [trip.id] }),
  applicant: one(user, { fields: [tripApplication.applicantId], references: [user.id] }),
}));

export const transportRelations = relations(transport, ({ one }) => ({
  trip: one(trip, { fields: [transport.tripId], references: [trip.id] }),
}));

export const accommodationRelations = relations(accommodation, ({ one }) => ({
  trip: one(trip, { fields: [accommodation.tripId], references: [trip.id] }),
}));

export const activityRelations = relations(activity, ({ one }) => ({
  trip: one(trip, { fields: [activity.tripId], references: [trip.id] }),
}));

export const expenseRelations = relations(expense, ({ one }) => ({
  trip: one(trip, { fields: [expense.tripId], references: [trip.id] }),
  paidBy: one(user, { fields: [expense.paidById], references: [user.id] }),
}));

export const checklistItemRelations = relations(checklistItem, ({ one }) => ({
  trip: one(trip, { fields: [checklistItem.tripId], references: [trip.id] }),
}));

export const memoryRelations = relations(memory, ({ one, many }) => ({
  trip: one(trip, { fields: [memory.tripId], references: [trip.id] }),
  author: one(user, { fields: [memory.authorId], references: [user.id] }),
  photos: many(photo),
}));

export const photoRelations = relations(photo, ({ one }) => ({
  trip: one(trip, { fields: [photo.tripId], references: [trip.id] }),
  memory: one(memory, { fields: [photo.memoryId], references: [memory.id] }),
}));

export const reportRelations = relations(report, ({ one }) => ({
  reporter: one(user, { fields: [report.reporterId], references: [user.id]}),
  targetUser: one(user, { fields: [report.targetUserId], references: [user.id]}),
  targetTrip: one(trip, { fields: [report.targetTripId], references: [trip.id] }),
}));
