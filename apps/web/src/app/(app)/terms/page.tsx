import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="16 November 2026">
      <section>
        <p>By creating an account you agree to these terms. Please read them — they&apos;re short.</p>
      </section>
      <section>
        <h2>Who can use TripMate</h2>
        <p>You must be at least 18 years old and give true information about yourself.</p>
      </section>
      <section>
        <h2>Meeting people</h2>
        <ul>
          <li>TripMate helps you find travel buddies, but we don&apos;t verify identities and we are not part of the trips you organise.</li>
          <li>Use your judgement: meet in public places first, tell someone where you are, and leave a trip whenever you feel unsafe.</li>
          <li>Costs you agree to share are arrangements between members.</li>
        </ul>
      </section>
      <section>
        <h2>Be respectful</h2>
        <ul>
          <li>No harassment, hate, scams, spam or commercial advertising.</li>
          <li>Only post photos and content you have the right to share.</li>
          <li>Use contact details you receive only to plan the trip.</li>
        </ul>
        <p>You can block or report anyone from their profile. We may remove content or accounts that break these rules.</p>
      </section>
      <section>
        <h2>Your content</h2>
        <p>You keep ownership of what you post. You allow us to store it and show it to the people it&apos;s shared with, only to run the service.</p>
      </section>
      <section>
        <h2>The service</h2>
        <p>
          TripMate is free, provided as-is, and may change or have interruptions. You can stop using it and{" "}
          <Link href="/settings" className="text-primary hover:underline">
            delete your account
          </Link>{" "}
          at any time. See the{" "}
          <Link href="/privacy" className="text-primary hover:underline">
            Privacy Policy
          </Link>{" "}
          for how we handle your data.
        </p>
      </section>
    </LegalPage>
  );
}
