"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import type { ShopIdentity } from "@/lib/types";
import { BackspaceIcon, LockIcon, SpinnerIcon } from "@/components/icons";
import { Note, Skeleton } from "@/components/ui";
import { ShopMark } from "@/components/ShopMark";

/** The pad is built for a six-digit passcode, and submits as soon as it has one. */
const LENGTH = 6;

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

export function LoginScreen() {
  const router = useRouter();

  const [shop, setShop] = useState<ShopIdentity | null>(null);
  const [entry, setEntry] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

  // Anyone who still holds a live token should never see this screen.
  useEffect(() => {
    if (getToken()) router.replace("/");
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    api
      .shop()
      .then((s) => {
        if (!cancelled) setShop(s);
      })
      .catch(() => {
        if (!cancelled) setError("Cannot reach the billing server.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const submit = useCallback(
    async (passcode: string) => {
      setBusy(true);
      setError(null);
      try {
        await api.login(passcode);
        router.replace("/");
      } catch (err) {
        setEntry("");
        setShake((n) => n + 1);
        setError(err instanceof ApiError ? err.message : "Could not sign in.");
        setBusy(false);
      }
    },
    [router]
  );

  const push = useCallback(
    (digit: string) => {
      if (busy) return;
      setError(null);
      setEntry((prev) => {
        if (prev.length >= LENGTH) return prev;
        const next = prev + digit;
        if (next.length === LENGTH) void submit(next);
        return next;
      });
    },
    [busy, submit]
  );

  const drop = useCallback(() => {
    if (busy) return;
    setError(null);
    setEntry((prev) => prev.slice(0, -1));
  }, [busy]);

  // A desktop keyboard should work as well as the pad does.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        push(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        drop();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [push, drop]);

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-[21rem]">
        {shop ? (
          <ShopMark
            name={shop.shop.name}
            tagline={shop.shop.tagline}
            monogram={shop.shop.monogram}
          />
        ) : (
          <div className="flex flex-col items-center gap-4">
            <Skeleton className="size-11 rounded-slip" />
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-3 w-28" />
          </div>
        )}

        <p className="mt-6 flex items-center justify-center gap-2 text-sm text-ink-2">
          <LockIcon size={15} />
          Enter passcode
        </p>

        {/* Filled counters, not the digits. */}
        <div
          key={shake}
          className={`mt-5 flex items-center justify-center gap-3 ${shake ? "animate-refuse" : ""}`}
        >
          {Array.from({ length: LENGTH }, (_, i) => (
            <span
              key={i}
              className={`size-3 rounded-full border transition-colors duration-150 ${
                i < entry.length ? "bg-ink border-ink" : "bg-transparent border-rule-firm"
              }`}
            />
          ))}
        </div>

        <div className="mt-4 min-h-10">
          {busy ? (
            <p className="flex items-center justify-center gap-2 text-sm text-ink-3">
              <SpinnerIcon size={15} />
              Checking
            </p>
          ) : error ? (
            <Note tone="bad">{error}</Note>
          ) : shop && !shop.authConfigured ? (
            <Note tone="warn" title="No passcode is set">
              Set AUTH_PASSCODE and AUTH_SESSION_SECRET in the backend environment.
            </Note>
          ) : null}
        </div>

        <div className="mt-1 grid grid-cols-3 gap-2.5">
          {KEYS.map((key, i) =>
            key === "" ? (
              <span key={i} />
            ) : key === "del" ? (
              <button
                key={i}
                type="button"
                onClick={drop}
                disabled={busy || entry.length === 0}
                aria-label="Delete last digit"
                className="h-16 grid place-items-center rounded-slip text-ink-2 transition-colors duration-150 hover:bg-sunk active:bg-rule/70 disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <BackspaceIcon size={22} />
              </button>
            ) : (
              <button
                key={i}
                type="button"
                onClick={() => push(key)}
                disabled={busy}
                className="h-16 rounded-slip border border-rule bg-surface text-2xl font-semibold text-ink figures shadow-[0_1px_2px_rgb(23_21_15/0.05)] transition-[background-color,transform] duration-100 hover:bg-sunk active:scale-[0.97] active:bg-rule/60 disabled:opacity-40"
              >
                {key}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
