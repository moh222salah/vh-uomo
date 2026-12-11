import type { Metadata } from 'next';
import Link from 'next/link';
import { ReturnLookupForm, ReturnRequestForm } from '@/components/ReturnForms';
import { getLocale } from '@/lib/i18n';
import { RETURNS_COPY } from '@/lib/returns-copy';
import { shopWhatsAppNumber, whatsAppHref } from '@/lib/whatsapp';
import { pageMetadata, sectionPhoto } from '@/lib/seo';
import { seoCopy } from '@/lib/seo-copy';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = seoCopy('/returns', locale);
  const photo = sectionPhoto('atelier-fabric');
  return pageMetadata({
    internal: '/returns',
    locale,
    title: copy.title,
    description: copy.description,
    photo,
    photoAlt: photo.alt[locale],
  });
}

const WhatsAppText = {
  ar: 'مرحبًا، عندي سؤال عن إرجاع أو استبدال قطعة.',
  en: 'Hello, I have a question about returning or exchanging a piece.',
};

export default async function ReturnsPage() {
  const locale = await getLocale();
  const copy = RETURNS_COPY[locale];
  const number = shopWhatsAppNumber();
  const contactHref = number ? whatsAppHref(number, WhatsAppText[locale]) : null;

  return (
    <div className="shell py-12 md:py-16">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 className="mt-4 text-3xl leading-tight md:text-5xl">{copy.title}</h1>
      <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink/70">{copy.lead}</p>

      <section aria-labelledby="returns-windows" className="mt-12 border-t border-stone pt-8">
        <h2 id="returns-windows" className="text-xl md:text-2xl">{copy.windowsTitle}</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {copy.windows.map((window) => (
            <div key={window.title} className="card p-5">
              <p className="eyebrow text-brass">{window.period}</p>
              <h3 className="mt-3 text-lg leading-snug">{window.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{window.body}</p>
              <p className="mt-3 text-[11px] text-ink/45">{window.basis}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="returns-conditions" className="mt-12 border-t border-stone pt-8">
        <h2 id="returns-conditions" className="text-xl md:text-2xl">{copy.conditionsTitle}</h2>
        <ul className="mt-4 space-y-2 ps-5 text-sm leading-relaxed text-ink/70">
          {copy.conditions.map((condition) => (
            <li key={condition} className="list-disc marker:text-brass">{condition}</li>
          ))}
        </ul>
        <h3 className="mt-8 text-base">{copy.shippingTitle}</h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/70">{copy.shippingBody}</p>
      </section>

      <section aria-labelledby="returns-steps" className="mt-12 border-t border-stone pt-8">
        <h2 id="returns-steps" className="text-xl md:text-2xl">{copy.stepsTitle}</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-2">
          {copy.steps.map((step, index) => (
            <li key={step.title} className="flex gap-4 border border-stone/70 p-4">
              <span aria-hidden className="numeral text-sm text-brass">{`0${index + 1}`}</span>
              <div>
                <h3 className="text-base leading-snug">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/65">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="returns-state" className="mt-12 border-t border-stone pt-8">
        <h2 id="returns-state" className="text-xl md:text-2xl">{copy.orderStateTitle}</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/70">{copy.orderStateBody}</p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/50">{copy.orderStateNote}</p>
      </section>

      <section aria-labelledby="returns-automation" className="mt-12 border-t border-stone pt-8">
        <h2 id="returns-automation" className="text-xl md:text-2xl">{copy.automationTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">{copy.automationIntro}</p>
        <table className="mt-6 w-full border-collapse text-start text-[12.5px] leading-relaxed">
          <caption className="sr-only">{copy.automationTitle}</caption>
          <thead>
            <tr className="border-b border-stone text-[10px] uppercase tracking-[0.16em] text-ink/50">
              <th scope="col" className="py-2 pe-3 text-start font-normal">{copy.automationColumns.step}</th>
              <th scope="col" className="py-2 text-start font-normal">{copy.automationColumns.who}</th>
            </tr>
          </thead>
          <tbody>
            {copy.automationRows.map((row) => (
              <tr key={row.step} className="border-b border-stone/60 align-top">
                <td className="py-3 pe-3">{row.step}</td>
                <td className="py-3">
                  <span
                    className={`mb-1 inline-block border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${
                      row.automatic ? 'border-jade/50 text-jade' : 'border-brass/40 text-brass'
                    }`}
                  >
                    {row.automatic ? (locale === 'ar' ? 'تلقائي' : 'Automatic') : locale === 'ar' ? 'بيد شخص' : 'A person'}
                  </span>
                  <span className="block text-ink/70">{row.who}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 className="mt-8 text-base text-clay">{copy.notAutomatedTitle}</h3>
        <ul className="mt-3 space-y-2 ps-5 text-sm leading-relaxed text-ink/65">
          {copy.notAutomated.map((item) => (
            <li key={item} className="list-disc marker:text-clay">{item}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="returns-form" className="mt-12 border-t border-stone pt-8">
        <h2 id="returns-form" className="text-xl md:text-2xl">{copy.formTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">{copy.formIntro}</p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="card p-5">
            <ReturnRequestForm locale={locale} />
          </div>
          <div className="border border-stone/70 p-5">
            <h3 className="text-base">{copy.lookupTitle}</h3>
            <p className="mb-4 mt-2 text-sm leading-relaxed text-ink/60">{copy.lookupIntro}</p>
            <ReturnLookupForm locale={locale} />
          </div>
        </div>
      </section>

      <section aria-labelledby="returns-contact" className="mt-12 border-t border-stone pt-8">
        <h2 id="returns-contact" className="text-xl md:text-2xl">{copy.contactTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">{copy.contactBody}</p>
        {contactHref ? (
          <a
            href={contactHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn mt-4 inline-flex"
          >
            {copy.contactCta}
          </a>
        ) : (
          <p className="mt-3 text-sm text-ink/50">{copy.contactMissing}</p>
        )}
      </section>

      <section aria-labelledby="returns-legal" className="mt-12 border-t border-stone pt-8">
        <h2 id="returns-legal" className="text-base">{copy.legalTitle}</h2>
        <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-ink/55">{copy.legalBody}</p>
        <ul className="mt-3 flex flex-wrap gap-4 text-[12px]">
          {copy.legalLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-brass underline">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[12px] text-ink/45">
          <Link href="/المجموعات" className="underline">
            {locale === 'ar' ? 'العودة إلى المجموعات' : 'Back to the collections'}
          </Link>
        </p>
      </section>
    </div>
  );
}
