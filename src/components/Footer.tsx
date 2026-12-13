import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { t } from '@/lib/i18n';
import { shopWhatsAppNumber, whatsAppHref } from '@/lib/whatsapp';
import type { Locale } from '@/lib/types';

export default function Footer({ locale }: { locale: Locale }) {
  const number = shopWhatsAppNumber();
  return (
    <footer className="mt-24 border-t border-stone bg-mist/40">
      <div className="shell py-16">
        <div className="flex flex-wrap items-end justify-between gap-8 border-b border-stone pb-12">
          <div className="footer-brand">
            <BrandLogo variant="stacked" className="footer-logo" />
          </div>
          <div className="max-w-xs">
            <p className="eyebrow">{t(locale, 'brand.tagline')}</p>
            <p className="mt-3 text-xs leading-relaxed text-ink/60">{t(locale, 'footer.hours')}</p>
            {number ? (
              <a
                href={whatsAppHref(number, locale === 'ar' ? 'مرحباً، عندي استفسار عن VH أومو.' : 'Hello, I have a question about VH Uomo.')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-[11px] uppercase tracking-[0.24em] text-brass hover:text-ink"
              >
                {locale === 'ar' ? 'واتساب' : 'WhatsApp'} ↗
              </a>
            ) : null}
          </div>
        </div>

        <div className="grid gap-10 pt-12 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <div className="eyebrow">{t(locale, 'footer.services')}</div>
            <ul className="mt-4 space-y-2.5 text-sm text-ink/70">
              <li><Link href="/حسابي" className="hover:text-brass">{t(locale, 'footer.track')}</Link></li>
              <li><Link href="/الإرجاع" className="hover:text-brass">{t(locale, 'nav.returns')}</Link></li>
              <li><Link href="/الأتيليه" className="hover:text-brass">{t(locale, 'nav.atelier')}</Link></li>
              <li><Link href="/المجموعات" className="hover:text-brass">{t(locale, 'nav.collections')}</Link></li>
            </ul>
          </div>
          <div>
            <div className="eyebrow">{t(locale, 'nav.prive')}</div>
            <p className="mt-4 text-sm leading-relaxed text-ink/70">{t(locale, 'home.prive.body')}</p>
            <Link href="/بريفيه" className="mt-4 inline-block text-[10.5px] uppercase tracking-[0.24em] text-brass hover:text-ink">
              {t(locale, 'home.prive.cta')} →
            </Link>
          </div>
          <div>
            <div className="eyebrow">{t(locale, 'footer.contact')}</div>
            <p className="mt-4 text-xs leading-relaxed text-ink/60">{t(locale, 'footer.contactLine')}</p>
          </div>
          <div>
            <div className="eyebrow">{t(locale, 'footer.legal')}</div>
            <p className="mt-4 text-xs leading-relaxed text-ink/50">
              © {new Date().getFullYear()} VH Uomo. {t(locale, 'footer.rights')}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
