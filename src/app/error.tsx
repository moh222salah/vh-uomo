'use client';

import Link from 'next/link';

/**
 * The house's own failure page. Without it a runtime error drops the visitor on the framework's
 * default screen, which looks nothing like the store and offers no way back.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="shell flex min-h-[70vh] flex-col items-start justify-center py-20">
      <div className="flex items-center gap-4">
        <span className="h-px w-12 bg-brass" aria-hidden />
        <p className="eyebrow">VH UOMO</p>
      </div>
      <p
        className="display mt-8 text-[26vw] leading-none text-transparent md:text-[12rem]"
        style={{ WebkitTextStroke: '1px rgba(217,185,122,0.55)' }}
        aria-hidden
      >
        خطأ
      </p>
      <h1 className="mt-2 max-w-lg text-3xl leading-snug">تعذّر عرض هذه الصفحة.</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/65">
        Something went wrong on this page. Nothing was taken from you and no order was placed. Try again, or go back to
        the collections.
      </p>
      {error?.digest ? <p className="mt-4 text-[10px] uppercase tracking-[0.24em] text-ink/35">ref {error.digest}</p> : null}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="button" onClick={reset} className="btn">
          أعد المحاولة
        </button>
        <Link href="/المجموعات" className="btn btn-ghost">
          المجموعات
        </Link>
      </div>
    </div>
  );
}
