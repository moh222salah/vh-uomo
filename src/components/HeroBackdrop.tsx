import HeroSuit from '@/components/HeroSuit';
import MaisonPicture from '@/components/MaisonPicture';
import { maison } from '@/lib/maison';
import type { Locale } from '@/lib/types';

/**
 * The picture behind the headline: one render of the maison, with its own tuxedo turning
 * on the stand. The stage keeps the render's 16:9 so the canvas stays registered on it.
 */
export default function HeroBackdrop({ locale }: { locale: Locale }) {
  return (
    <div className="maison-hero" aria-hidden>
      <div className="maison-hero-stage">
        <MaisonPicture image={maison['maison-rotunda']} locale={locale} sizes="(min-width: 768px) 130vw, 240vw" priority />
        <HeroSuit locale={locale} />
      </div>
      <div className="maison-hero-vignette" />
    </div>
  );
}
