import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import HeaderEffects from '@/components/HeaderEffects';
import { setLocale } from '@/app/actions';
import { getCurrentUser } from '@/lib/auth';
import { cartCount, readCartToken } from '@/lib/cart';
import { t } from '@/lib/i18n';
import type { Locale } from '@/lib/types';

export default async function Header({ locale }: { locale: Locale }) {
  const [user, token] = await Promise.all([await getCurrentUser(), await readCartToken()]);
  const count = await cartCount(token);
  const otherLocale: Locale = locale === 'ar' ? 'en' : 'ar';
  const staff = user?.role === 'owner' || user?.role === 'staff';

  const primary = [
    { href: '/المجموعات', label: t(locale, 'nav.collections') },
    { href: '/الأتيليه', label: t(locale, 'nav.atelier') },
    { href: '/بريفيه', label: t(locale, 'nav.prive') },
  ];
  const secondary = [
    { href: '/الإرجاع', label: t(locale, 'nav.returns') },
    { href: '/حسابي', label: t(locale, 'nav.account') },
  ];
  const everything = [...primary, ...secondary, ...(staff ? [{ href: '/الإدارة', label: t(locale, 'nav.admin') }] : [])];

  const languageForm = (className: string) => (
    <form action={setLocale}>
      <input type="hidden" name="locale" value={otherLocale} />
      <button type="submit" className={className}>{t(locale, 'common.language')}</button>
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
          <nav className="site-nav" aria-label="Secondary">
            {secondary.map((item) => (
              <Link key={item.href} href={item.href} className="navlink">{item.label}</Link>
            ))}
            {staff && <Link href="/الإدارة" className="navlink text-brass">{t(locale, 'nav.admin')}</Link>}
          </nav>
          <div className="site-lang">{languageForm('lang-switch')}</div>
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
          <Link href="/السلة" className="cart-pill" aria-label={`${t(locale, 'nav.cart')} ${count}`}>
            <svg aria-hidden viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 8h14l-1 12H6L5 8Z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            <span className="cart-pill-label">{t(locale, 'nav.cart')}</span>
            <span className="cart-count" data-empty={count === 0 ? '' : undefined}>{count}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
