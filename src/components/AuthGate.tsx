"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken, onTokenChange } from "@/lib/auth";
import { Skeleton } from "@/components/ui";

/**
 * Lets the app render as soon as a token exists, rather than waiting on a
 * round-trip to verify it. A stale token costs one rejected request, and the
 * API layer clears it the moment that happens, which trips the subscription
 * below and sends us to the passcode screen.
 *
 * Note that the children are always rendered, and merely hidden while the gate
 * is closed, rather than swapped out for the placeholder. Returning the
 * placeholder *instead* of the children meant the page segment underneath
 * never rendered during a prerender, so Next could not validate any gated
 * route for instant navigation and dropped it - every screen in the app paid
 * for the gate. Nothing identifying is in the shell; the data behind it all
 * needs the token.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      // Deferring by a microtask keeps the first state update out of the
      // effect's synchronous phase, which React 19 flags.
      await Promise.resolve();
      if (cancelled) return;
      if (getToken()) setAllowed(true);
      else router.replace("/login");
    })();

    // Covers expiry noticed mid-session and signing out in another tab.
    const stop = onTokenChange((token) => {
      if (token) return;
      setAllowed(false);
      router.replace("/login");
    });

    return () => {
      cancelled = true;
      stop();
    };
  }, [router]);

  return (
    <>
      {!allowed && (
        <div
          className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-4"
          aria-busy
        >
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-36 w-full rounded-slip" />
          <Skeleton className="h-64 w-full rounded-slip" />
        </div>
      )}
      <div className={allowed ? "contents" : "hidden"}>{children}</div>
    </>
  );
}
