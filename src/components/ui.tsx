import type { WhatsAppStatus } from "@/lib/types";
import {
  AlertIcon,
  CheckIcon,
  ClockIcon,
  SpinnerIcon,
} from "@/components/icons";

/**
 * A panel. Flat, hairline-ruled, with a shadow that has a real offset rather
 * than a halo. Never nest one inside another.
 */
export function Slip({
  title,
  aside,
  description,
  children,
  bare = false,
  className = "",
}: {
  title?: string;
  aside?: React.ReactNode;
  description?: string;
  children: React.ReactNode;
  bare?: boolean;
  className?: string;
}) {
  return (
    <section
      className={`bg-surface border border-rule rounded-slip shadow-[0_1px_2px_rgb(23_21_15/0.05)] ${className}`}
    >
      {(title || aside) && (
        <header className="flex items-baseline justify-between gap-3 px-4 sm:px-5 pt-4 pb-3 border-b border-rule">
          <div className="min-w-0">
            {title && (
              <h2 className="text-[0.8125rem] font-semibold uppercase tracking-[0.07em] text-ink-2">
                {title}
              </h2>
            )}
            {description && <p className="text-sm text-ink-3 mt-1 normal-case">{description}</p>}
          </div>
          {aside}
        </header>
      )}
      <div className={bare ? "" : "p-4 sm:p-5"}>{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="block text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-3 mb-1.5"
      >
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-ink-3 mt-1.5">{hint}</p>}
    </div>
  );
}

/** 44px tall so a thumb in motion can hit it; 16px text so iOS will not zoom. */
export const inputClass =
  "w-full h-11 rounded-slip border border-rule-firm bg-surface px-3 text-base sm:text-sm text-ink " +
  "placeholder:text-ink-3/70 outline-none transition-colors duration-150 " +
  "hover:border-ink-3/50 focus:border-accent focus:ring-2 focus:ring-accent/15 " +
  "disabled:bg-sunk disabled:text-ink-3 disabled:cursor-not-allowed";

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  className = "",
  children,
  disabled,
  ...props
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "send";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const sizes = {
    sm: "h-9 px-3 text-sm gap-1.5",
    md: "h-11 px-4 text-sm gap-2",
    lg: "h-13 px-5 text-base gap-2.5",
  } as const;

  const variants = {
    primary:
      "bg-accent text-white border border-accent hover:bg-accent-deep hover:border-accent-deep active:bg-accent-deep",
    send:
      "bg-ok text-white border border-ok hover:brightness-95 active:brightness-90",
    secondary:
      "bg-surface text-ink border border-rule-firm hover:bg-sunk hover:border-ink-3/50 active:bg-sunk",
    ghost:
      "bg-transparent text-accent border border-transparent hover:bg-accent-tint active:bg-accent-tint",
    danger:
      "bg-surface text-bad border border-rule-firm hover:bg-bad-tint hover:border-bad/40 active:bg-bad-tint",
  } as const;

  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={
        "inline-flex items-center justify-center rounded-slip font-semibold " +
        "transition-[background-color,border-color,filter] duration-150 select-none " +
        "disabled:opacity-45 disabled:cursor-not-allowed " +
        `${sizes[size]} ${variants[variant]} ${className}`
      }
      {...props}
    >
      {loading ? <SpinnerIcon /> : icon}
      {children}
    </button>
  );
}

/**
 * A message. Full border plus a tint plus a leading icon - never a coloured
 * bar down one side.
 */
export function Note({
  tone = "bad",
  title,
  children,
  action,
}: {
  tone?: "bad" | "ok" | "warn" | "info";
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  const tones = {
    bad: { box: "bg-bad-tint border-bad/30 text-bad", Glyph: AlertIcon },
    ok: { box: "bg-ok-tint border-ok/30 text-ok", Glyph: CheckIcon },
    warn: { box: "bg-warn-tint border-warn/30 text-warn", Glyph: AlertIcon },
    info: { box: "bg-accent-tint border-accent/25 text-accent-deep", Glyph: ClockIcon },
  } as const;
  const { box, Glyph } = tones[tone];

  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-slip border px-4 py-3 ${box} animate-slip-in`}
    >
      <Glyph size={18} className="shrink-0 mt-0.5" />
      <div className="min-w-0 flex-1 text-sm">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? "mt-0.5 text-ink-2" : "text-ink-2"}>{children}</div>}
      </div>
      {action}
    </div>
  );
}

const STATUS: Record<
  WhatsAppStatus,
  { label: string; box: string; Glyph: typeof CheckIcon }
> = {
  sent: { label: "Sent", box: "bg-ok-tint text-ok border-ok/25", Glyph: CheckIcon },
  failed: { label: "Failed", box: "bg-bad-tint text-bad border-bad/25", Glyph: AlertIcon },
  not_sent: { label: "Not sent", box: "bg-sunk text-ink-3 border-rule-firm", Glyph: ClockIcon },
};

export function StatusPill({ status, className = "" }: { status: WhatsAppStatus; className?: string }) {
  const { label, box, Glyph } = STATUS[status] ?? STATUS.not_sent;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 h-6 text-xs font-semibold whitespace-nowrap ${box} ${className}`}
    >
      <Glyph size={13} />
      {label}
    </span>
  );
}

/** Loading shows the shape of what is coming, not a spinner in empty space. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-rule/60 ${className}`} aria-hidden />;
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="text-center px-6 py-14">
      <p className="text-base font-semibold text-ink">{title}</p>
      {children && <p className="text-sm text-ink-3 mt-1.5 max-w-sm mx-auto">{children}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
