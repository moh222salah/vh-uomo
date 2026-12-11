/**
 * The house icon set: hairline drawings that trace themselves when the card
 * they sit in (a `.group`) is hovered. Decorative, so hidden from readers.
 */
const PATHS: Record<string, string[]> = {
  moon: ['M30 8a18 18 0 1 0 18 24A14 14 0 0 1 30 8Z', 'M44 8v6M41 11h6'],
  ring: ['M32 54a18 18 0 1 0 0-36 18 18 0 0 0 0 36Z', 'M26 18l6-9 6 9-6 5Z', 'M32 23v4'],
  case: ['M10 22h44v28a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3Z', 'M24 22v-6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6', 'M10 34h44', 'M29 34v5h6v-5'],
  tie: ['M26 8h12l-3 8 6 30-9 10-9-10 6-30Z', 'M28 12h8'],
  tape: ['M8 40a24 14 0 0 1 48 0', 'M8 40a24 14 0 0 0 48 0', 'M16 38v5M24 41v6M32 42v6M40 41v6M48 38v5'],
  scissors: ['M14 14l28 30', 'M14 50l28-30', 'M12 14a5 5 0 1 0 0.1 0Z', 'M12 50a5 5 0 1 0 0.1 0Z', 'M42 20l10-8M42 44l10 8'],
  chat: ['M10 14h44a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H28l-12 10V42h-6a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3Z', 'M20 26h24M20 33h14'],
  return: ['M14 30h28a10 10 0 0 1 0 20H22', 'M24 20l-10 10 10 10'],
  hanger: ['M32 10a5 5 0 1 1 5 5l-5 4v5', 'M32 24L8 44h48Z'],
};

export default function Icon({ name, className = 'h-9 w-9' }: { name: keyof typeof PATHS | string; className?: string }) {
  const paths = PATHS[name] ?? [];
  return (
    <svg viewBox="0 0 64 64" className={`icon-draw ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths.map((d, i) => (
        <path key={i} d={d} pathLength={1} style={{ ['--i' as string]: i }} />
      ))}
    </svg>
  );
}
