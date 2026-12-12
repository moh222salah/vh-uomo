'use client';

/**
 * The last resort: this renders when the root layout itself fails, so it cannot use
 * the site's stylesheet or fonts and carries its own inline styles. It says what
 * happened, in both languages, and offers the one link that always works.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0b0a09',
          color: '#efe9dd',
          fontFamily: 'system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif',
          padding: '2rem',
        }}
      >
        <div style={{ maxWidth: '34rem' }}>
          <p style={{ margin: 0, fontSize: '0.7rem', letterSpacing: '0.42em', color: '#d9b97a' }}>VH UOMO</p>
          <h1 style={{ margin: '1.25rem 0 0', fontSize: '1.9rem', lineHeight: 1.35, fontWeight: 400 }}>
            تعذّر تحميل الموقع.
          </h1>
          <p style={{ margin: '0.75rem 0 0', fontSize: '0.95rem', lineHeight: 1.8, color: 'rgba(239,233,221,0.7)' }}>
            حدث خطأ قبل أن تُعرض الصفحة. لم يُخصم منك شيء ولم يُسجَّل أي طلب.
          </p>
          <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', lineHeight: 1.7, color: 'rgba(239,233,221,0.5)' }} dir="ltr">
            The site could not be loaded. Nothing was charged and no order was placed.
          </p>
          {error?.digest ? (
            <p style={{ margin: '1rem 0 0', fontSize: '0.65rem', letterSpacing: '0.24em', color: 'rgba(239,233,221,0.35)' }}>
              ref {error.digest}
            </p>
          ) : null}
          <div style={{ marginTop: '1.75rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={reset}
              style={{
                background: '#d9b97a',
                color: '#0b0a09',
                border: 0,
                padding: '0.8rem 1.4rem',
                fontSize: '0.75rem',
                letterSpacing: '0.16em',
                cursor: 'pointer',
              }}
            >
              أعد المحاولة · Try again
            </button>
            {/* A global error renders outside the router, so next/link is not available here. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                border: '1px solid rgba(239,233,221,0.35)',
                color: '#efe9dd',
                padding: '0.8rem 1.4rem',
                fontSize: '0.75rem',
                letterSpacing: '0.16em',
                textDecoration: 'none',
              }}
            >
              الرئيسية · Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
