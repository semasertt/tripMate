import "server-only";
import { db } from "@tripmate/db";

// Everything stored about one user (GDPR right of access). Other people's personal data
// is left out: trips are included with their plans, but members appear by name only.
export async function exportUserData(userId: string) {
  const [user, profile, memberships, applications, expenses, memories, photos, blocks, reports] = await Promise.all([
    db.query.user.findFirst({
      columns: { id: true, name: true, email: true, emailVerified: true, createdAt: true, termsAcceptedAt: true, image: true },
      where: (u, { eq }) => eq(u.id, userId),
    }),
    db.query.profile.findFirst({ where: (p, { eq }) => eq(p.userId, userId) }),
    db.query.tripMember.findMany({
      where: (m, { eq }) => eq(m.userId, userId),
      with: {
        trip: {
          with: {
            transports: true,
            accommodations: true,
            activities: true,
            checklistItems: true,
            members: { columns: { role: true }, with: { user: { columns: { name: true } } } },
          },
        },
      },
    }),
    db.query.tripApplication.findMany({
      columns: { tripId: true, status: true, message: true, createdAt: true, decidedAt: true },
      where: (a, { eq }) => eq(a.applicantId, userId),
    }),
    db.query.expense.findMany({ where: (e, { eq }) => eq(e.paidById, userId) }),
    db.query.memory.findMany({ where: (m, { eq }) => eq(m.authorId, userId) }),
    db.query.photo.findMany({ columns: { id: true, tripId: true, memoryId: true, key: true, createdAt: true }, where: (p, { eq }) => eq(p.uploaderId, userId) }),
    db.query.userBlock.findMany({ columns: { blockedId: true, createdAt: true }, where: (b, { eq }) => eq(b.blockerId, userId) }),
    db.query.report.findMany({
      columns: { targetUserId: true, targetTripId: true, reason: true, details: true, status: true, createdAt: true },
      where: (r, { eq }) => eq(r.reporterId, userId),
    }),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    account: user,
    profile,
    trips: memberships.map((m) => ({ role: m.role, joinedAt: m.joinedAt, ...m.trip })),
    applications,
    expensesYouPaid: expenses,
    memories,
    photos,
    blockedUsers: blocks,
    reportsYouMade: reports,
  };
}
