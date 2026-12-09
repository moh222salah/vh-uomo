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

  return (
    <header className="border-b border-stone bg-ivory/90 backdrop-blur sticky top-0 z-30">
      <div className="shell flex items-center justify-between gap-4 py-4">
        <Link href="/" className="flex flex-col leading-none">
          <span className="font-display text-2xl tracking-[0.18em]">VH</span>
          <span className="text-[10px] uppercase tracking-[0.4em] text-brass">Uomo · Cairo</span>
        </Link>

        <nav className="hidden items-center gap-7 text-[11px] uppercase tracking-[0.22em] md:flex">
          <Link href="/collections" className="hover:text-brass">{t(locale, 'nav.collections')}</Link>
          <Link href="/atelier" className="hover:text-brass">{t(locale, 'nav.atelier')}</Link>
          <Link href="/prive" className="hover:text-brass">{t(locale, 'nav.prive')}</Link>
          <Link href="/account" className="hover:text-brass">{t(locale, 'nav.account')}</Link>
          {(user?.role === 'owner' || user?.role === 'staff') && (
            <Link href="/admin" className="text-brass hover:text-ink">{t(locale, 'nav.admin')}</Link>
          )}
        </nav>

        <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.18em]">
          <form action={setLocale}>
            <input type="hidden" name="locale" value={otherLocale} />
            <button type="submit" className="hover:text-brass">{t(locale, 'common.language')}</button>
          </form>
          <Link href="/cart" className="border border-ink px-3 py-2 hover:bg-ink hover:text-ivory">
            {t(locale, 'nav.cart')}{count > 0 ? ` · ${count}` : ''}
          </Link>
        </div>
      </div>
    </header>
  );
}
