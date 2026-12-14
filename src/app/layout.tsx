import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { Alexandria, Amiri, Bodoni_Moda, Jost } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import CursorGlow from '@/components/CursorGlow';
import ScrollProgress from '@/components/ScrollProgress';
import { WhatsAppProvider } from '@/components/WhatsAppContext';
import { dir, getLocale } from '@/lib/i18n';
import { siteUrl } from '@/lib/site';
import JsonLd from '@/components/JsonLd';
import { organisationLd, websiteLd } from '@/lib/seo';

const display = Bodoni_Moda({ subsets: ['latin'], weight: ['400', '500'], style: ['normal'], variable: '--font-bodoni', display: 'swap' });
const sans = Jost({ subsets: ['latin'], variable: '--font-jost', display: 'swap' });
const arabic = Alexandria({ subsets: ['arabic', 'latin'], variable: '--font-alexandria', display: 'swap', preload: false });
const arabicDisplay = Amiri({ subsets: ['arabic'], weight: ['400', '700'], variable: '--font-amiri', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'VH Uomo · Maison de tailleur, Cairo',
    template: '%s · VH Uomo',
  },
  description:
    'VH Uomo is a Cairo maison for luxury menswear: ready-to-wear tailoring, made-to-measure commissions and the VH Prive membership.',
  applicationName: 'VH Uomo',
  openGraph: {
    type: 'website',
    siteName: 'VH Uomo',
    locale: 'en_EG',
    url: siteUrl(),
    title: 'VH Uomo · Maison de tailleur, Cairo',
    description: 'Ready-to-wear tailoring, made-to-measure commissions and the VH Prive membership.',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'VH Uomo · بيت الخياطة، وسط القاهرة',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VH Uomo · Maison de tailleur, Cairo',
    description: 'Ready-to-wear tailoring, made-to-measure commissions and the VH Prive membership.',
    images: ['/og.png'],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0b0a09',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const theme = (await cookies()).get('vh_theme')?.value === 'light' ? 'light' : 'dark';
  return (
    <html lang={locale} dir={dir(locale)} data-theme={theme} className={`${display.variable} ${sans.variable} ${arabic.variable} ${arabicDisplay.variable}`}>
      <body className="min-h-screen bg-ivory text-ink antialiased">
        {/* The house and the site itself. No address, no telephone, no opening hours:
            the maison has not supplied them, and an invented one in structured data is
            worse than a missing one. */}
        <JsonLd data={[organisationLd(), websiteLd()]} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:min-w-[44px] focus:items-center focus:border focus:border-ink focus:bg-ivory focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:tracking-[0.2em]"
        >
          {locale === 'ar' ? 'تخطَّ إلى المحتوى' : 'Skip to content'}
        </a>
        <ScrollProgress />
        <CursorGlow />
        <WhatsAppProvider locale={locale}>
          <Header locale={locale} />
          <main id="main" tabIndex={-1} className="pb-16 sm:pb-0">{children}</main>
          <Footer locale={locale} />
          <FloatingWhatsApp />
        </WhatsAppProvider>
      </body>
    </html>
  );
}
