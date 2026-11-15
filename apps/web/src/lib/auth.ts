import "server-only";
import { db, schema } from "@tripmate/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { sendEmail } from "@/server/email";
import { deleteUserFiles, userFileKeys } from "@/server/media";

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET }
    : undefined;

export const googleEnabled = Boolean(google);

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Reset your TripMate password",
        heading: "Reset your password",
        paragraphs: [`Hi ${user.name}, someone (hopefully you) asked to reset your TripMate password.`, "The link is valid for one hour. If you didn't ask for this, you can ignore this email."],
        action: { label: "Choose a new password", url },
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Confirm your email for TripMate",
        heading: `Welcome, ${user.name}!`,
        paragraphs: ["Please confirm your email address. You need a confirmed email to publish trips and to apply to other people's trips."],
        action: { label: "Confirm my email", url },
      });
    },
  },
  socialProviders: google ? { google } : {},
  user: {
    deleteUser: {
      enabled: true,
      // Database rows go with ON DELETE CASCADE; files in R2 have to be removed by hand.
      beforeDelete: async (user) => {
        pendingFileDeletes.set(user.id, await userFileKeys(user.id));
      },
      afterDelete: async (user) => {
        await deleteUserFiles(pendingFileDeletes.get(user.id) ?? []);
        pendingFileDeletes.delete(user.id);
      },
    },
  },
  // nextCookies must stay last so Server Actions can set auth cookies.
  plugins: [nextCookies()],
});

const pendingFileDeletes = new Map<string, string[]>();

export type Session = typeof auth.$Infer.Session;
