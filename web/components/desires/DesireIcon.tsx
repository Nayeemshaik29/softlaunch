import { desireInfo } from "@/lib/desires";

/** A desire's emoji. Decorative: the label next to it says what it is. */
export function DesireIcon({ id, size = 40, className = "" }: { id: string; size?: number; className?: string }) {
  return (
    <span aria-hidden className={`inline-block leading-none ${className}`} style={{ fontSize: size }}>
      {desireInfo(id)?.emoji ?? "✨"}
    </span>
  );
}
