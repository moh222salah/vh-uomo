import Link from 'next/link';
import { t } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

export default function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="mt-24 border-t border-stone bg-mist/60">
      <div className="shell grid gap-10 py-14 md:grid-cols-4">
        <div>
          <div className="font-display text-xl tracking-[0.2em]">VH UOMO</div>
          <p className="mt-3 text-xs leading-relaxed text-ink/70">
            12 Abdel Khalek Tharwat, Downtown Cairo
            <br />
            Sunday to Thursday, 11:00 – 20:00
          </p>
        </div>
        <div>
          <div className="eyebrow">{t(locale, 'footer.services')}</div>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/account" className="hover:text-brass">{t(locale, 'footer.track')}</Link></li>
            <li><Link href="/atelier" className="hover:text-brass">{t(locale, 'nav.atelier')}</Link></li>
            <li><Link href="/collections" className="hover:text-brass">{t(locale, 'nav.collections')}</Link></li>
          </ul>
        </div>
        <div>
          <div className="eyebrow">{t(locale, 'nav.prive')}</div>
          <p className="mt-4 text-sm text-ink/70">{t(locale, 'home.prive.body')}</p>
          <Link href="/prive" className="mt-4 inline-block text-xs uppercase tracking-[0.2em] text-brass">
            {t(locale, 'home.prive.cta')}
          </Link>
        </div>
        <div>
          <div className="eyebrow">{t(locale, 'footer.newsletter')}</div>
          <p className="mt-4 text-sm text-ink/70">{t(locale, 'footer.newsletter.body')}</p>
          <p className="mt-4 text-xs text-ink/50">care@vhuomo.example · +20 2 2574 0000</p>
        </div>
      </div>
      <div className="border-t border-stone/70 py-5 text-center text-[10px] uppercase tracking-[0.3em] text-ink/50">
        © {new Date().getFullYear()} VH Uomo · {t(locale, 'footer.rights')}
      </div>
    </footer>
  );
}
