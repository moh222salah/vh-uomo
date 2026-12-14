import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import HeaderEffects from '@/components/HeaderEffects';
import ThemeToggle from '@/components/ThemeToggle';
import { setLocale } from '@/app/actions';
import { getCurrentUser } from '@/lib/auth';
import { cartCount, readCartToken } from '@/lib/cart';
import { t } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

const glyph = {
  'aria-hidden': true,
  viewBox: '0 0 24 24',
  width: 20,
  height: 20,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export default async function Header({ locale }: { locale: Locale }) {
  const [user, token] = await Promise.all([await getCurrentUser(), await readCartToken()]);
  const count = await cartCount(token);
  const otherLocale: Locale = locale === 'ar' ? 'en' : 'ar';
  const staff = user?.role === 'owner' || user?.role === 'staff';

  const primary = [
    { href: '/المجموعات', label: t(locale, 'nav.collections') },
    { href: '/الأتيليه', label: t(locale, 'nav.atelier') },
    { href: '/بريفيه', label: t(locale, 'nav.prive') },
    { href: '/الإرجاع', label: t(locale, 'nav.returns') },
  ];
  const account = { href: '/حسابي', label: t(locale, 'nav.account') };
  const everything = [...primary, account, ...(staff ? [{ href: '/الإدارة', label: t(locale, 'nav.admin') }] : [])];

  const languageForm = (className: string, icon = false) => (
    <form action={setLocale}>
      <input type="hidden" name="locale" value={otherLocale} />
      <button type="submit" className={className} aria-label={icon ? t(locale, 'common.language') : undefined} title={icon ? t(locale, 'common.language') : undefined}>
        {icon ? (
          <>
            <svg {...glyph}>
              <circle cx="12" cy="12" r="8.5" />
              <path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5s1.2-6.2 3.6-8.5Z" />
            </svg>
            <span className="header-icon-tag" aria-hidden>{otherLocale === 'ar' ? 'ع' : 'EN'}</span>
          </>
        ) : (
          t(locale, 'common.language')
        )}
      </button>
    </form>
  );

  return (
    <header className="site-header">
      <HeaderEffects />
      <div className="shell site-header-bar">
        <div className="site-header-start">
          <nav className="site-nav" aria-label="Primary">
            {primary.map((item) => (
              <Link key={item.href} href={item.href} className="navlink">{item.label}</Link>
            ))}
          </nav>
        </div>

        <Link href="/" className="brand-link" aria-label="VH Uomo">
          <BrandLogo variant="header" />
        </Link>

        <div className="site-header-end">
          {staff && (
            <nav className="site-nav" aria-label="Secondary">
              <Link href="/الإدارة" className="navlink text-brass">{t(locale, 'nav.admin')}</Link>
            </nav>
          )}
          <div className="site-lang">{languageForm('header-icon', true)}</div>
          <ThemeToggle label={locale === 'ar' ? 'الوضع النهاري' : 'Light mode'} />
          <details className="mobile-menu">
            <summary className="menu-toggle" aria-label={t(locale, 'nav.menu')}>
              <span aria-hidden className="menu-toggle-lines" />
            </summary>
            <div className="mobile-menu-panel">
              <nav aria-label={t(locale, 'nav.menu')}>
                {everything.map((item, index) => (
                  <Link key={item.href} href={item.href} className="mobile-link" style={{ ['--i' as string]: index }}>
                    <span className="mobile-link-index" aria-hidden>{String(index + 1).padStart(2, '0')}</span>
                    <span className="mobile-link-label">{item.label}</span>
                  </Link>
                ))}
              </nav>
              <div className="mobile-menu-foot">{languageForm('lang-switch')}</div>
            </div>
          </details>
          <Link href={account.href} className="header-icon" aria-label={account.label} title={account.label}>
            <svg {...glyph}>
              <circle cx="12" cy="8.5" r="3.75" />
              <path d="M4.75 20c.9-3.7 3.7-5.5 7.25-5.5s6.35 1.8 7.25 5.5" />
            </svg>
          </Link>
          <Link href="/السلة" className="header-icon" aria-label={`${t(locale, 'nav.cart')} ${count}`} title={t(locale, 'nav.cart')}>
            <svg {...glyph}>
              <path d="M5 8h14l-1 12H6L5 8Z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            {count > 0 && <span className="header-icon-tag">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
