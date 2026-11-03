import { cn } from "@/lib/utils";

export function ProgressBar({ value, max, className }: { value: number; max: number; className?: string }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const over = max > 0 && value > max;

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-surface-container", className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width]", over ? "bg-tertiary-container" : "bg-primary")}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
