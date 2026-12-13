import MaisonPicture from '@/components/MaisonPicture';
import { maison, type MaisonName } from '@/lib/maison';
import type { Locale } from '@/lib/types';

/**
 * The picture behind the headline: three renders of the maison that dissolve into one
 * another on a slow loop, each drifting very slightly. It is CSS only, so it costs no
 * JavaScript, and under prefers-reduced-motion it stops on the first frame.
 *
 * The first frame is the largest-contentful-paint image of the page, so it is the only
 * one that loads eagerly.
 */
const FRAMES: MaisonName[] = ['maison-rotunda', 'maison-skyline', 'maison-hall'];

export default function HeroBackdrop({ locale }: { locale: Locale }) {
  return (
    <div className="maison-hero" aria-hidden>
      {FRAMES.map((name, index) => (
        <div key={name} className="maison-hero-frame" style={{ ['--i' as string]: index }}>
          <MaisonPicture image={maison[name]} locale={locale} sizes="100vw" priority={index === 0} />
        </div>
      ))}
      <div className="maison-hero-vignette" />
    </div>
  );
}
