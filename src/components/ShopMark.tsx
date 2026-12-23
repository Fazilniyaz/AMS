/**
 * The shop's name block, set the way it is printed at the head of the paper
 * slip. This is the one surface where that block appears as itself; inside the
 * app the same identity is carried by the top bar.
 */
export function ShopMark({
  name,
  tagline,
  monogram,
}: {
  name: string;
  tagline: string;
  monogram: string;
}) {
  return (
    <div className="text-center">
      <span className="inline-grid place-items-center size-11 rounded-slip bg-ink text-paper text-[0.8125rem] font-bold tracking-[0.06em] figures">
        {monogram}
      </span>
      <h1 className="mt-4 text-[1.75rem] leading-none font-bold tracking-[-0.02em] text-ink">
        {name}
      </h1>
      <p className="mt-2.5 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-ink-3">
        {tagline}
      </p>
      <div className="mt-5 mx-auto w-16 border-t border-rule-firm" />
    </div>
  );
}
