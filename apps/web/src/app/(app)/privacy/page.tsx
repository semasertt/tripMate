import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="16 November 2026">
      <section>
        <p>
          TripMate helps people find travel buddies and plan trips together. This policy explains what personal data we
          store, why, who can see it and how you control it. We keep data to the minimum the app needs.
        </p>
      </section>

      <section>
        <h2>What we store</h2>
        <ul>
          <li>
            <strong>Account:</strong> name, email address, password (stored only as a secure hash) or your Google sign-in.
          </li>
          <li>
            <strong>Profile:</strong> city, home country, optional university, bio, travel styles and an optional profile photo.
          </li>
          <li>
            <strong>Contact details (optional):</strong> Instagram username and WhatsApp number.
          </li>
          <li>
            <strong>Gender (optional):</strong> used only to check women-only or men-only trips. It is never shown to anyone.
          </li>
          <li>
            <strong>Trips and plans:</strong> destinations, dates, budgets, transport, stays, activities, expenses and checklists.
          </li>
          <li>
            <strong>Applications:</strong> requests to join trips and the note you write with them.
          </li>
          <li>
            <strong>Journal:</strong> memories and photos you add to your trips.
          </li>
          <li>
            <strong>Safety:</strong> people you block and reports you send.
          </li>
        </ul>
      </section>

      <section>
        <h2>Who can see what</h2>
        <ul>
          <li>Your profile (name, city, country, university, bio, travel styles, photo) is visible to signed-in TripMate members.</li>
          <li>Public trips are visible to signed-in members. Private trips are visible only to you.</li>
          <li>
            <strong>Contact details are shown only to people on an accepted trip with you</strong> — never publicly.
          </li>
          <li>Trip plans, expenses, memories and photos are visible only to the people on that trip.</li>
          <li>Reports are confidential: the reported person is not told who reported them.</li>
        </ul>
      </section>

      <section>
        <h2>Why we use it</h2>
        <p>
          We process your data to provide the service you signed up for. Optional details such as contact information,
          gender and photos are processed only because you chose to add them, and you can remove them at any time. We keep
          safety reports to protect our members.
        </p>
      </section>

      <section>
        <h2>Service providers</h2>
        <p>We use these processors to run TripMate. They only process data on our behalf:</p>
        <ul>
          <li>Neon — database hosting (EU, Frankfurt)</li>
          <li>Vercel — web hosting</li>
          <li>Cloudflare R2 — photo storage</li>
          <li>Resend — account and notification emails</li>
          <li>Google — only if you choose “Continue with Google”</li>
        </ul>
        <p>
          We don&apos;t sell your data and we don&apos;t use advertising or tracking cookies — only the cookie that keeps you
          signed in.
        </p>
      </section>

      <section>
        <h2>Your rights</h2>
        <ul>
          <li>Edit your profile at any time.</li>
          <li>
            Download all your data from{" "}
            <Link href="/settings" className="text-primary hover:underline">
              Settings
            </Link>
            .
          </li>
          <li>Delete your account from Settings — this removes your profile, the trips you host, memories and photos.</li>
          <li>You can also complain to your national data protection authority.</li>
        </ul>
      </section>

      <section>
        <h2>Retention</h2>
        <p>We keep your data while your account exists. Deleting your account removes it from our database and photo storage straight away.</p>
      </section>

      <section>
        <h2>Age</h2>
        <p>TripMate is only for people aged 18 or over.</p>
      </section>
    </LegalPage>
  );
}
