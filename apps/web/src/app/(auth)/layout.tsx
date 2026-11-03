import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center px-margin-mobile py-space-xl md:justify-center md:px-margin">
      <div className="flex w-full max-w-md flex-col gap-space-xl">
        <Logo />
        <div className="rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1 md:p-space-xl">
          {children}
        </div>
      </div>
    </main>
  );
}
