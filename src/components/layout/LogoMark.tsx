import { cx } from "@/components/ui/primitives";

/**
 * Solid square tile with the "TO" initials in the opposite palette, so it
 * stays legible over any section. Shared by the header and the menu sheet.
 * Inside a `.logo-hover` link, hovering rolls the initials up and round again.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        "relative grid size-10 place-items-center overflow-hidden rounded-[10px] bg-bg sm:size-12 sm:rounded-xl",
        "font-display text-[16px] leading-none font-bold tracking-[-0.06em] sm:text-[19px]",
        className,
      )}
    >
      <span className="absolute inset-0 bg-fg" />
      <span className="logo-type relative text-[color:var(--logo-ink,var(--bg))]">
        <span>TO</span>
      </span>
    </span>
  );
}
