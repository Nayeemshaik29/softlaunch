"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { MoodToggle } from "@/lib/mood";
import { EnergyMeter } from "./EnergyMeter";

const NAV = [
  { href: "/swipe", label: "Discover" },
  { href: "/likes", label: "Likes" },
  { href: "/matches", label: "Matches" },
  { href: "/notifications", label: "Activity" },
];

export function AppHeader({ unread = 0 }: { unread?: number }) {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Logo href="/swipe" variant="full" />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => {
            const active = path.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex min-h-12 items-center rounded-md px-4 text-sm font-medium ${active ? "text-text" : "text-muted hover:text-text"}`}
              >
                {n.label}
                {n.href === "/notifications" && unread > 0 && (
                  <span className="ml-2 rounded-full bg-accent px-2 text-xs text-on-accent tabular" aria-label={`${unread} unread`}>{unread}</span>
                )}
                {active && <span aria-hidden className="absolute inset-x-4 bottom-2 h-0.5 rounded-full bg-accent" />}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <MoodToggle />
          <EnergyMeter />
          <Link
            href="/settings"
            aria-label="Settings"
            aria-current={path.startsWith("/settings") ? "page" : undefined}
            className={`inline-flex min-h-12 min-w-12 items-center justify-center rounded-md ${path.startsWith("/settings") ? "text-accent" : "text-muted hover:text-text"}`}
          >
            <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}

/** Phone: bottom tab bar (thumb reach). */
export function BottomNav({ unread = 0 }: { unread?: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-4 px-1">
        {NAV.map((n) => {
          const active = path.startsWith(n.href);
          return (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-14 items-center justify-center text-sm font-medium ${active ? "text-accent" : "text-muted"}`}
              >
                <span className="cap-bar">{n.label}</span>
                {n.href === "/notifications" && unread > 0 && (
                  <span className="cap-bar absolute right-1 top-1 rounded-full bg-accent px-1.5 text-xs leading-4 text-on-accent tabular" aria-label={`${unread} unread`}>{unread > 99 ? "99+" : unread}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
