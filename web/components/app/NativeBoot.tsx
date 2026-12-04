"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { isNative, protectScreen } from "@/lib/native";

/**
 * Phone apps only (no-op on the website). Runs on EVERY page, signed in or not:
 *  - hides the native splash screen once the first page is ready (it waits for us: launchAutoHide is off)
 *  - the apps never show the marketing landing page: "/" goes straight to Log in (which forwards to Discover when signed in)
 *  - the apps' local file server answers every folder URL (/plus/, /chat/…) with the home page's index.html, so a full
 *    page load anywhere but "/" shows the landing page under the wrong address: re-open the real page in-app instead
 */
export function NativeBoot() {
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isNative()) return;
    // Android's "Font size" setting multiplies ALL text. Reading text should grow as far as the person wants, but the
    // tab bar, the logo and the giant headlines stop where they still fit the screen (--tz-* in globals.css).
    const probe = document.createElement("div");
    probe.style.cssText = "position:absolute;visibility:hidden;font:100px/1 sans-serif;width:max-content";
    probe.textContent = "x";
    document.body.append(probe);
    const scale = probe.offsetHeight / 100 || 1;
    probe.remove();
    const cap = (max: number) => String(Math.min(scale, max) / scale);
    document.documentElement.style.setProperty("--tz-bar", cap(1.15));
    document.documentElement.style.setProperty("--tz-display", cap(1.1));
    document.documentElement.style.setProperty("--tz-card", cap(1.25));
    document.documentElement.style.setProperty("--tz-logo", cap(1));
    void import("@capacitor/splash-screen").then(({ SplashScreen }) => SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => {}));
  }, []);

  useEffect(() => {
    if (!isNative()) return;
    // screenshot blocking belongs to chats only: lift it anywhere else (a reload can skip the chat page's cleanup)
    if (!path.startsWith("/chat")) void protectScreen(false);
    if (path === "/") router.replace("/login");
    else if (document.querySelector("[data-landing]")) router.replace(location.pathname + location.search);
  }, [path, router]);

  return null;
}
