import { GraduationCap, MapPin, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/session";
import { getProfile } from "@/server/profile";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-body-md text-secondary">Loading…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  if (!profile) {
    redirect("/profile/edit");
  }

  const firstName = user.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-space-xl">
      <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">Hi, {firstName}!</h1>

      <section className="flex flex-col gap-space-md rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
        <div className="flex items-start justify-between gap-space-md">
          <div className="flex flex-col gap-space-xs">
            <h2 className="text-title-md text-on-surface">{user.name}</h2>
            <p className="flex items-center gap-space-xs text-body-sm text-secondary">
              <MapPin className="size-4" />
              {profile.homeCity} · from {profile.country}
            </p>
            {profile.university && (
              <p className="flex items-center gap-space-xs text-body-sm text-secondary">
                <GraduationCap className="size-4" />
                {profile.university}
              </p>
            )}
          </div>
          <Link href="/profile/edit" className={buttonVariants({ variant: "subtle", size: "sm" })}>
            <Pencil data-icon="inline-start" />
            Edit
          </Link>
        </div>
        {profile.bio && <p className="text-body-md text-on-surface-variant">{profile.bio}</p>}
      </section>

      <section className="flex flex-col items-center gap-space-sm rounded-3xl border border-dashed border-outline-variant p-space-xl text-center">
        <h2 className="text-title-md text-on-surface">No trips yet</h2>
        <p className="text-body-sm text-secondary">Trip planning is coming next.</p>
      </section>
    </div>
  );
}
