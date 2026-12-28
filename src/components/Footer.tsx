import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { publishedContent } from '@/lib/content';
import { t } from '@/lib/i18n';
import { shopWhatsAppNumber, whatsAppHref } from '@/lib/whatsapp';
import type { Locale } from '@/lib/types';

export default async function Footer({ locale }: { locale: Locale }) {
  const number = shopWhatsAppNumber();
  const ar = locale === 'ar';
  const published = await publishedContent();
  const address = published['visit.address']?.[locale];
  const hours = published['visit.hours']?.[locale];
  const map = published['visit.map']?.[locale];
  const links = [
    ['/المجموعات', t(locale, 'nav.collections')],
    ['/الأتيليه', t(locale, 'nav.atelier')],
    ['/بريفيه', t(locale, 'nav.prive')],
    ['/الإرجاع', t(locale, 'nav.returns')],
    ['/حسابي', t(locale, 'footer.track')],
  ] as const;

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <BrandLogo variant="stacked" className="footer-logo" />
            <p className="eyebrow">{t(locale, 'brand.tagline')}</p>
          </div>

          <nav aria-label={t(locale, 'footer.services')}>
            <h2 className="eyebrow">{t(locale, 'footer.services')}</h2>
            <ul className="footer-links">
              {links.map(([href, label]) => (
                <li key={href}><Link href={href} className="hover:text-brass">{label}</Link></li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="eyebrow">{t(locale, 'footer.contact')}</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/65">
              {address ? <>{address}<br />{hours ?? t(locale, 'footer.hours')}</> : t(locale, 'footer.contactLine')}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/الأتيليه" className="btn">{t(locale, 'home.hero.secondary')}</Link>
              {number ? (
                <a
                  href={whatsAppHref(number, ar ? 'مرحباً، عندي استفسار عن VH أومو.' : 'Hello, I have a question about VH Uomo.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  {ar ? 'واتساب' : 'WhatsApp'} ↗
                </a>
              ) : null}
              {map ? (
                <a href={map} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  {ar ? 'الخريطة' : 'Map'} ↗
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <p className="footer-legal">© {new Date().getFullYear()} VH Uomo. {t(locale, 'footer.rights')}</p>
      </div>
    </footer>
  );
}
