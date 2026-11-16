import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { REPORT_REASON_LABELS } from "@tripmate/shared";
import { ActionButton } from "@/components/action-button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";
import { isAdmin, listReports } from "@/server/safety";
import { resolveReportAction } from "../../account-actions";

export const metadata: Metadata = { title: "Reports" };

// Moderation queue for ADMIN_EMAILS.
export default function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-space-lg px-margin-mobile py-space-xl md:px-margin">
      <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">Reports</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-surface-container-low" />}>
        <Reports searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Reports({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireUser();
  if (!isAdmin(user.email)) notFound();

  const status = (await searchParams).status === "resolved" ? "resolved" : "open";
  const reports = await listReports(status);

  return (
    <>
      <nav className="flex gap-space-lg border-b border-outline-variant/60">
        {(["open", "resolved"] as const).map((s) => (
          <Link
            key={s}
            href={s === "open" ? "/admin/reports" : "/admin/reports?status=resolved"}
            className={cn(
              "border-b-2 pb-space-sm text-title-sm capitalize",
              status === s ? "border-primary text-primary" : "border-transparent text-on-surface-variant",
            )}
          >
            {s}
          </Link>
        ))}
      </nav>

      {reports.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-outline-variant p-space-xl text-center text-body-sm text-secondary">
          No {status} reports.
        </p>
      ) : (
        <ul className="flex flex-col gap-space-md">
          {reports.map((r) => (
            <li key={r.id} className="flex flex-col gap-space-sm rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg shadow-level-1">
              <div className="flex flex-wrap items-center justify-between gap-space-sm">
                <Badge variant="accent">{REPORT_REASON_LABELS[r.reason]}</Badge>
                <span className="text-label-sm font-normal text-secondary">{formatDate(r.createdAt)}</span>
              </div>
              <p className="text-body-md text-on-surface">
                <Link href={`/users/${r.targetUser.id}`} className="font-semibold hover:text-primary">
                  {r.targetUser.name}
                </Link>{" "}
                <span className="text-secondary">({r.targetUser.email})</span> reported by{" "}
                <Link href={`/users/${r.reporter.id}`} className="font-semibold hover:text-primary">
                  {r.reporter.name}
                </Link>
              </p>
              {r.targetTrip && (
                <p className="text-body-sm text-secondary">
                  Trip:{" "}
                  <Link href={`/trips/${r.targetTrip.id}`} className="text-primary hover:underline">
                    {r.targetTrip.title}
                  </Link>
                </p>
              )}
              {r.details && <p className="rounded-xl bg-surface-container-low px-4 py-3 text-body-sm whitespace-pre-line">{r.details}</p>}
              {status === "open" && (
                <ActionButton variant="outline" size="sm" className="w-fit" action={resolveReportAction.bind(null, r.id)}>
                  Mark as resolved
                </ActionButton>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
