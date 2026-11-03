import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { getProfile } from "@/server/profile";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Your profile" };

export default function EditProfilePage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-space-lg">
      <Suspense fallback={<p className="text-body-md text-secondary">Loading…</p>}>
        <EditProfile />
      </Suspense>
    </div>
  );
}

async function EditProfile() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  const isNew = !profile;

  return (
    <>
      <div className="flex flex-col gap-space-xs">
        <h1 className="text-headline-lg-mobile text-on-surface">
          {isNew ? "Set up your profile" : "Edit your profile"}
        </h1>
        <p className="text-body-md text-secondary">
          {isNew
            ? "Tell other students a bit about yourself. You can change this any time."
            : "This is what other students see on your profile."}
        </p>
      </div>

      <div className="rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1 md:p-space-xl">
        <ProfileForm
          isNew={isNew}
          defaults={{
            name: user.name,
            homeCity: profile?.homeCity ?? "",
            country: profile?.country ?? "",
            university: profile?.university ?? "",
            bio: profile?.bio ?? "",
          }}
        />
      </div>
    </>
  );
}
