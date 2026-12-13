/**
 * The house mark: the lapel-and-H shield, traced from the supplied logo into SVG so it is
 * sharp at every size. Files live in /public/brand.
 *
 * `header` is the compact lockup (mark + set wordmark), `stacked` is the full vertical
 * lockup the logo was drawn with, and `mark` is the shield alone.
 */
export default function BrandLogo({
  variant = 'header',
  className = '',
  priority = false,
}: {
  variant?: 'header' | 'stacked' | 'mark';
  className?: string;
  priority?: boolean;
}) {
  if (variant === 'stacked') {
    return (
      <img
        src="/brand/vh-uomo-logo.svg"
        alt="VH Uomo"
        width={645}
        height={435}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`brand-logo-stacked ${className}`}
      />
    );
  }
  if (variant === 'mark') {
    return (
      <img
        src="/brand/vh-uomo-mark.svg"
        alt="VH Uomo"
        width={304}
        height={294}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`brand-logo-mark ${className}`}
      />
    );
  }
  return (
    <span className={`brand-lockup ${className}`}>
      <img
        src="/brand/vh-uomo-mark.svg"
        alt=""
        aria-hidden
        width={304}
        height={294}
        loading="eager"
        decoding="async"
        className="brand-lockup-mark"
      />
      <span className="brand-lockup-word" aria-hidden>
        <span>VH</span>
        <span>Uomo</span>
      </span>
    </span>
  );
}
