import { LogOut } from "lucide-react";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/session";
import { signOutAction } from "./actions";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-outline-variant/60 bg-surface-container-lowest/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-margin-mobile md:px-margin">
          <Logo href="/dashboard" />
          <Suspense>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-margin-mobile py-space-xl md:px-margin">
        {children}
      </main>
    </>
  );
}

async function UserMenu() {
  const session = await getSession();
  if (!session) return null;

  return (
    <div className="flex items-center gap-space-md">
      <span className="hidden text-label-md text-on-surface-variant sm:inline">{session.user.name}</span>
      <form action={signOutAction}>
        <Button type="submit" variant="ghost" size="sm">
          <LogOut data-icon="inline-start" />
          Log out
        </Button>
      </form>
    </div>
  );
}
