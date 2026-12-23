import Link from "next/link";

export const NAV_LINKS = [
  { href: "/", label: "New bill" },
  { href: "/bills", label: "History" },
];

/**
 * Presentational only, so it renders both in the prerendered shell (with no
 * active link yet) and on the client once the pathname is known.
 */
export function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav className="flex items-center gap-1" aria-label="Main">
      {NAV_LINKS.map((link) => {
        const active =
          pathname === null
            ? false
            : link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`h-9 px-3 inline-flex items-center rounded-slip text-sm font-semibold transition-colors duration-150 ${
              active
                ? "bg-paper text-ink"
                : "text-paper/70 hover:text-paper hover:bg-white/10"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
