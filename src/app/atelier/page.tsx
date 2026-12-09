import type { Metadata } from 'next';
import AppointmentForm from '@/components/AppointmentForm';
import { bookableDates, slotAvailability } from '@/lib/appointments';
import { getCurrentUser } from '@/lib/auth';
import { getLocale, t } from '@/lib/i18n';

export const metadata: Metadata = {
  title: 'Atelier',
  description: 'Book a fitting or a consultation at the VH Uomo atelier in Downtown Cairo.',
};

export default async function AtelierPage() {
  const locale = await getLocale();
  const user = await getCurrentUser();
  const dates = await bookableDates();
  const availability: Record<string, Array<{ slot: string; remaining: number }>> = {};
  for (const date of dates) availability[date] = await slotAvailability(date);

  return (
    <div className="shell grid gap-12 py-14 md:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="eyebrow">{t(locale, 'home.atelier.title')}</p>
        <h1 className="mt-4 text-3xl md:text-4xl">{t(locale, 'atelier.title')}</h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/70">{t(locale, 'atelier.body')}</p>
        <ul className="mt-8 space-y-3 text-sm text-ink/70">
          <li>· 28 measurements, paper pattern kept for five years</li>
          <li>· Three fittings included in every commission</li>
          <li>· {t(locale, 'atelier.closed')}</li>
        </ul>
      </div>
      <div className="card p-6">
        <AppointmentForm
          locale={locale}
          dates={dates}
          availability={availability}
          defaults={{ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' }}
        />
      </div>
    </div>
  );
}
