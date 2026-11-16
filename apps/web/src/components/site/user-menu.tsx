"use client";

import { Menu } from "@base-ui/react/menu";
import { Flag, LogOut, Luggage, Pencil, Settings, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/avatar";

const itemClass =
  "flex cursor-default items-center gap-space-sm rounded-lg px-3 py-2.5 text-label-md text-on-surface outline-none select-none data-highlighted:bg-surface-container-low [&_svg]:size-4 [&_svg]:text-on-surface-variant";

export function UserMenu({
  user,
  isAdmin,
  signOut,
}: {
  user: { id: string; name: string; email: string; image: string | null };
  isAdmin: boolean;
  signOut: () => Promise<void>;
}) {
  const router = useRouter();

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Account menu"
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-primary/30"
      >
        <Avatar name={user.name} src={user.image} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className="z-50 outline-none">
          <Menu.Popup className="min-w-56 origin-(--transform-origin) rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-1.5 shadow-level-3 transition-[scale,opacity] duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
            <div className="px-3 py-2">
              <p className="text-title-sm text-on-surface">{user.name}</p>
              <p className="truncate text-body-sm text-secondary">{user.email}</p>
            </div>
            <Menu.Separator className="my-1 h-px bg-outline-variant/60" />
            <Menu.Item className={itemClass} onClick={() => router.push("/profile")}>
              <UserRound />
              My profile
            </Menu.Item>
            <Menu.Item className={itemClass} onClick={() => router.push("/profile/edit")}>
              <Pencil />
              Edit profile
            </Menu.Item>
            <Menu.Item className={itemClass} onClick={() => router.push("/trips")}>
              <Luggage />
              My trips
            </Menu.Item>
            <Menu.Item className={itemClass} onClick={() => router.push("/settings")}>
              <Settings />
              Settings
            </Menu.Item>
            {isAdmin && (
              <Menu.Item className={itemClass} onClick={() => router.push("/admin/reports")}>
                <Flag />
                Reports (admin)
              </Menu.Item>
            )}
            <Menu.Separator className="my-1 h-px bg-outline-variant/60" />
            <Menu.Item className={itemClass} onClick={() => signOut()}>
              <LogOut />
              Log out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
