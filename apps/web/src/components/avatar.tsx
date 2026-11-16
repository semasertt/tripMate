import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";

// Profile photo, or an initials avatar whose color is derived from the name so it stays stable.
const PALETTE = [
  "bg-primary-fixed text-on-primary-fixed-variant",
  "bg-tertiary-fixed text-on-tertiary-fixed-variant",
  "bg-secondary-container text-on-secondary-fixed-variant",
  "bg-success/15 text-[#1f7a5a]",
];

const SIZES = { sm: "size-8 text-label-sm", md: "size-10 text-label-md", lg: "size-14 text-title-md", xl: "size-20 text-headline-sm" };

export function Avatar({
  name,
  src,
  size = "md",
  className,
}: {
  name: string;
  src?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- served by /api/media redirects, not next/image
      <img
        src={src}
        alt=""
        className={cn("shrink-0 rounded-full object-cover ring-2 ring-surface-container-lowest", SIZES[size], className)}
      />
    );
  }
  const hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold ring-2 ring-surface-container-lowest",
        PALETTE[hash % PALETTE.length],
        SIZES[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ names, max = 3 }: { names: string[]; max?: number }) {
  const extra = names.length - max;
  return (
    <span className="flex -space-x-2">
      {names.slice(0, max).map((name, i) => (
        <Avatar key={`${name}-${i}`} name={name} size="sm" />
      ))}
      {extra > 0 && (
        <span className="inline-flex size-8 items-center justify-center rounded-full bg-surface-container text-label-sm text-primary ring-2 ring-surface-container-lowest">
          +{extra}
        </span>
      )}
    </span>
  );
}
