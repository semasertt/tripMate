import type { ReactNode } from "react";

// Shared layout for the Privacy Policy and Terms pages.
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-space-lg px-margin-mobile py-space-xl md:px-margin">
      <header className="flex flex-col gap-space-xs">
        <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">{title}</h1>
        <p className="text-body-sm text-secondary">Last updated {updated}</p>
      </header>
      <div className="flex flex-col gap-space-lg rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg text-body-md text-on-surface-variant shadow-level-1 md:p-space-xl [&_h2]:text-title-md [&_h2]:text-on-surface [&_li]:ml-5 [&_li]:list-disc [&_section]:flex [&_section]:flex-col [&_section]:gap-space-sm [&_strong]:text-on-surface">
        {children}
      </div>
    </article>
  );
}
