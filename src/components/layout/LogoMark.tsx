import { cx } from "@/components/ui/primitives";

/**
 * Solid square tile with the "TO" initials in the opposite palette, so it
 * stays legible over any section. Shared by the header and the menu sheet.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        "grid size-11 place-items-center bg-fg text-[color:var(--logo-ink,var(--bg))] sm:size-12",
        "font-display text-[17px] leading-none font-bold tracking-[-0.06em] sm:text-[19px]",
        className,
      )}
    >
      TO
    </span>
  );
}
