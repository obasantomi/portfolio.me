import { cx } from "@/components/ui/primitives";

/**
 * Solid square tile with the "TO" initials in the opposite palette, so it
 * stays legible over any section. Shared by the header and the menu sheet.
 * Inside a `.logo-hover` link, hovering hollows the tile into a hairline frame.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        "relative grid size-11 place-items-center bg-bg sm:size-12",
        "font-display text-[17px] leading-none font-bold tracking-[-0.06em] sm:text-[19px]",
        className,
      )}
    >
      <span className="logo-fill absolute inset-0 bg-fg" />
      <span className="logo-type relative text-[color:var(--logo-ink,var(--bg))]">TO</span>
    </span>
  );
}
