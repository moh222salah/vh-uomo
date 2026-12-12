'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

/**
 * The house's own 500. An error boundary is a client component, so it cannot read
 * the locale cookie on the server; it reads the language the shell actually rendered
 * instead, and if it cannot, it shows both languages rather than guessing wrong.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [locale, setLocale] = useState<'ar' | 'en' | null>(null);

  useEffect(() => {
    const lang = document.documentElement.lang;
    // The language exists only on the document after mount: an error boundary gets no props and
    // cannot read the cookie on the server, so this is the one place the state has to be set here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocale(lang === 'en' ? 'en' : 'ar');
  }, []);

  const arabic = locale !== 'en';
  const english = locale !== 'ar';

  return (
    <div className="shell flex min-h-[70vh] flex-col items-start justify-center py-20">
      <div className="flex items-center gap-4">
        <span className="h-px w-12 bg-brass" aria-hidden />
        <p className="eyebrow">VH UOMO</p>
      </div>
      <p
        className="display mt-6 text-[26vw] leading-none text-transparent md:text-[12rem]"
        style={{ WebkitTextStroke: '1px rgba(217,185,122,0.55)' }}
        aria-hidden
      >
        500
      </p>
      {arabic ? (
        <>
          <h1 className="mt-2 max-w-lg text-3xl leading-snug">تعذّر عرض هذه الصفحة.</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/65">
            حدث خطأ أثناء تحميل الصفحة. لم يُخصم منك شيء ولم يُسجَّل أي طلب. جرّب مرة أخرى، أو عُد إلى المجموعات.
          </p>
        </>
      ) : null}
      {english ? (
        <>
          <h2 className={arabic ? 'mt-6 max-w-lg text-base leading-snug text-ink/70' : 'mt-2 max-w-lg text-3xl leading-snug'}>
            This page could not be shown.
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/60">
            Something failed while loading it. Nothing was charged and no order was placed. Try again, or go back to the
            collections.
          </p>
        </>
      ) : null}
      {error?.digest ? <p className="mt-4 text-[10px] uppercase tracking-[0.24em] text-ink/35">ref {error.digest}</p> : null}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="button" onClick={reset} className="btn">
          {arabic ? 'أعد المحاولة' : 'Try again'}
        </button>
        <Link href="/المجموعات" className="btn btn-ghost">
          {arabic ? 'المجموعات' : 'Collections'}
        </Link>
        <Link href="/" className="btn btn-ghost">
          {arabic ? 'الرئيسية' : 'Home'}
        </Link>
      </div>
    </div>
  );
}
