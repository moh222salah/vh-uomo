import Link from 'next/link';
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

  return (
    <header className="sticky top-0 z-30 border-b border-stone/80 bg-ivory/85 backdrop-blur-xl">
      <div className="shell flex items-center justify-between gap-6 py-3.5">
        <Link href="/" className="group flex items-baseline gap-2.5" aria-label="VH Uomo">
          <span className="font-display text-[26px] leading-none tracking-[0.16em]">VH</span>
          <span className="hidden text-[9px] uppercase tracking-[0.46em] text-brass transition-opacity group-hover:opacity-70 sm:block">
            Uomo
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-[10.5px] uppercase tracking-[0.24em] text-ink/75 md:flex">
          <Link href="/المجموعات" className="navlink hover:text-ink">{t(locale, 'nav.collections')}</Link>
          <Link href="/الأتيليه" className="navlink hover:text-ink">{t(locale, 'nav.atelier')}</Link>
          <Link href="/بريفيه" className="navlink hover:text-ink">{t(locale, 'nav.prive')}</Link>
          <Link href="/الإرجاع" className="navlink hover:text-ink">{t(locale, 'nav.returns')}</Link>
          <Link href="/حسابي" className="navlink hover:text-ink">{t(locale, 'nav.account')}</Link>
          {staff && <Link href="/الإدارة" className="navlink text-brass hover:text-brass">{t(locale, 'nav.admin')}</Link>}
        </nav>

        <div className="flex items-center gap-4 text-[10.5px] uppercase tracking-[0.2em]">
          <form action={setLocale}>
            <input type="hidden" name="locale" value={otherLocale} />
            <button type="submit" className="navlink text-ink/60 hover:text-ink">{t(locale, 'common.language')}</button>
          </form>
          <Link href="/السلة" className="flex min-h-11 items-center gap-2 border border-stone px-3 py-2 transition-colors hover:border-brass hover:text-brass">
            <span>{t(locale, 'nav.cart')}</span>
            <span className="numeral text-[11px] text-brass">{String(count).padStart(2, '0')}</span>
          </Link>
        </div>
      </div>

      <details className="group border-t border-stone/70 md:hidden">
        <summary className="shell flex min-h-11 cursor-pointer list-none items-center justify-between py-3 text-[10.5px] uppercase tracking-[0.26em] text-ink/70">
          <span>{t(locale, 'nav.menu')}</span>
          <span aria-hidden className="relative block h-3 w-4">
            <span className="absolute inset-x-0 top-0 h-px bg-current transition group-open:top-1.5 group-open:rotate-45" />
            <span className="absolute inset-x-0 bottom-0 h-px bg-current transition group-open:bottom-1.5 group-open:-rotate-45" />
          </span>
        </summary>
        <nav className="shell grid pb-5 text-[12px] uppercase tracking-[0.2em]">
          <Link href="/المجموعات" className="border-t border-stone/70 py-3.5">{t(locale, 'nav.collections')}</Link>
          <Link href="/الأتيليه" className="border-t border-stone/70 py-3.5">{t(locale, 'nav.atelier')}</Link>
          <Link href="/بريفيه" className="border-t border-stone/70 py-3.5">{t(locale, 'nav.prive')}</Link>
          <Link href="/الإرجاع" className="border-t border-stone/70 py-3.5">{t(locale, 'nav.returns')}</Link>
          <Link href="/حسابي" className="border-t border-stone/70 py-3.5">{t(locale, 'nav.account')}</Link>
          {staff && <Link href="/الإدارة" className="border-t border-stone/70 py-3.5 text-brass">{t(locale, 'nav.admin')}</Link>}
        </nav>
      </details>
    </header>
  );
}
