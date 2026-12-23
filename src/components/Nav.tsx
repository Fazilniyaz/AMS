"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NavLinks } from "@/components/NavLinks";
import { ActiveNavLinks } from "@/components/ActiveNavLinks";
import { SignOutIcon } from "@/components/icons";
import { api } from "@/lib/api";

/**
 * The shell's one committed colour field: ink, so the paper ground below it
 * reads as the work surface. Only the highlighted link depends on the current
 * URL, so that part alone sits behind Suspense.
 */
export function Nav({ monogram = "AMS", name = "AMS & SON" }: { monogram?: string; name?: string }) {
  const router = useRouter();

  function signOut() {
    api.signOut();
    router.replace("/login");
  }

  return (
    <header className="bg-ink text-paper sticky top-0 z-30">
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5 min-w-0 group">
          <span className="grid place-items-center size-8 rounded-slip bg-paper/15 text-[0.6875rem] font-bold tracking-[0.06em] shrink-0 figures">
            {monogram}
          </span>
          <span className="font-semibold tracking-[-0.01em] truncate">
            {name}
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-1">
          <Suspense fallback={<NavLinks pathname={null} />}>
            <ActiveNavLinks />
          </Suspense>

          <button
            type="button"
            onClick={signOut}
            aria-label="Sign out"
            title="Sign out"
            className="size-9 grid place-items-center rounded-slip text-paper/60 transition-colors duration-150 hover:text-paper hover:bg-white/10"
          >
            <SignOutIcon size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
