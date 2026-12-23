"use client";

import { useEffect, useState } from "react";
import { BillForm } from "@/components/BillForm";
import { api } from "@/lib/api";
import type { ShopConfig } from "@/lib/types";
import { Note } from "@/components/ui";

/**
 * Held for the life of the tab. The shop's name, numbering and WhatsApp state
 * do not change mid-session, and re-fetching them made the header flicker on
 * every return to this screen.
 */
let cachedConfig: ShopConfig | null = null;

export function NewBillScreen() {
  const [config, setConfig] = useState<ShopConfig | null>(cachedConfig);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .config()
      .then((c) => {
        cachedConfig = c;
        if (cancelled) return;
        setConfig(c);
        setOffline(false);
      })
      .catch((err) => {
        // A rejected session is the gate's business, not an outage.
        if (!cancelled && err?.status !== 401) setOffline(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-4">
      {/* The heading lives in the route's static shell; this is the part
          that needs the server to answer first. */}
      <p className="text-xs text-ink-3 -mt-1">
        {config ? (
          <>
            Next no.{" "}
            <span className="figures font-semibold text-ink-2">#{config.billStartNo}</span> or later
          </>
        ) : (
          " "
        )}
      </p>

      {offline && (
        <Note tone="bad" title="The billing server is not reachable">
          Start the backend with <code className="font-mono text-xs">npm run dev</code> in
          AMSBillingBE, or check NEXT_PUBLIC_API_BASE_URL.
        </Note>
      )}

      <BillForm config={config} />
    </div>
  );
}
