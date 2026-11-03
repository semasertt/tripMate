import { MapPin } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { coverFor } from "@/lib/places";
import { cn } from "@/lib/utils";

// Destination photo with overlay slots, or a gradient when we have no photo for the place.
export function TripCover({
  destination,
  className,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority,
  children,
}: {
  destination: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  children?: ReactNode;
}) {
  const src = coverFor(destination);

  return (
    <div className={cn("relative overflow-hidden bg-surface-container", className)}>
      {src ? (
        <Image src={src} alt="" fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-primary-container via-primary to-on-primary-fixed-variant">
          <MapPin className="size-12 text-on-primary/30" />
        </div>
      )}
      <div className="absolute inset-0 bg-linear-to-t from-on-surface/60 via-transparent to-on-surface/10" />
      {children}
    </div>
  );
}
