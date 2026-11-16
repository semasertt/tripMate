import "server-only";
import { after } from "next/server";
import { db } from "@tripmate/db";
import { absoluteUrl, sendEmailSafely } from "./email";

// Emails about applications. They run after the response is sent, so a slow or failing
// email never delays or breaks the action that triggered it.

async function tripAndPeople(tripId: string, otherUserId: string) {
  const [t, other] = await Promise.all([
    db.query.trip.findFirst({
      columns: { id: true, title: true },
      where: (t, { eq }) => eq(t.id, tripId),
      with: { host: { columns: { name: true, email: true } } },
    }),
    db.query.user.findFirst({ columns: { name: true, email: true }, where: (u, { eq }) => eq(u.id, otherUserId) }),
  ]);
  return t && other ? { trip: t, other } : null;
}

export function notifyNewApplication(tripId: string, applicantId: string) {
  after(async () => {
    const data = await tripAndPeople(tripId, applicantId);
    if (!data) return;
    await sendEmailSafely({
      to: data.trip.host.email,
      subject: `${data.other.name} wants to join “${data.trip.title}”`,
      heading: "New request to join your trip",
      paragraphs: [`${data.other.name} sent a request to join “${data.trip.title}”. Have a look at their profile and note, then accept or decline.`],
      action: { label: "Review the request", url: absoluteUrl(`/trips/${tripId}?tab=buddies`) },
    });
  });
}

export function notifyDecision(tripId: string, applicantId: string, accepted: boolean) {
  after(async () => {
    const data = await tripAndPeople(tripId, applicantId);
    if (!data) return;
    await sendEmailSafely(
      accepted
        ? {
            to: data.other.email,
            subject: `You're in! ${data.trip.host.name} accepted you for “${data.trip.title}”`,
            heading: "You've been accepted 🎉",
            paragraphs: [
              `${data.trip.host.name} accepted your request to join “${data.trip.title}”.`,
              "You can now see each other's contact details and plan the trip together in TripMate.",
            ],
            action: { label: "Open the trip planner", url: absoluteUrl(`/trips/${tripId}`) },
          }
        : {
            to: data.other.email,
            subject: `Update on “${data.trip.title}”`,
            heading: "Your request wasn't accepted this time",
            paragraphs: [`${data.trip.host.name} couldn't take you along on “${data.trip.title}”. There are plenty of other trips looking for buddies.`],
            action: { label: "Explore other trips", url: absoluteUrl("/explore") },
          },
    );
  });
}
