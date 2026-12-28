import Link from 'next/link';
import Reveal from '@/components/Reveal';
import { listFabrics } from '@/lib/catalog';
import { publishedContent } from '@/lib/content';
import { formatMoney } from '@/lib/money';
import { COD_FEE_CENTS, FREE_SHIPPING_THRESHOLD_CENTS } from '@/lib/pricing';
import { DEFECT_WINDOW_DAYS, RETURN_WINDOW_DAYS } from '@/lib/returns';
import type { Locale } from '@/lib/types';

/** Published words only: a missing key reads as empty, and an empty section is not rendered. */
async function words(locale: Locale) {
  const published = await publishedContent();
  return (key: string) => published[key]?.[locale] ?? '';
}

function Heading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <Reveal>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 max-w-[26ch] text-3xl md:text-[2.6rem]">{title}</h2>
    </Reveal>
  );
}

export async function GroomFabricsReviews({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const word = await words(locale);
  const fabricsTitle = word('home.fabrics.title');
  const fabrics = fabricsTitle ? await listFabrics() : [];
  const reviews = [1, 2, 3]
    .map((n) => ({ n, quote: word(`review.${n}.quote`), name: word(`review.${n}.name`) }))
    .filter((review) => review.quote && review.name);
  const items = word('groom.body').split('\n').map((line) => line.trim()).filter(Boolean);
  const facts = [word('groom.price'), word('groom.leadtime')].filter(Boolean);

  return (
    <>
      {word('groom.title') && items.length > 0 && (
        <section className="shell py-16 md:py-20">
          <div className="home-panel home-panel-compact">
            <Heading eyebrow={ar ? 'باقة العريس' : 'The groom'} title={word('groom.title')} />
            <ul className="grid gap-3 text-sm md:grid-cols-2">
              {items.map((item) => (
                <li key={item} className="border-s border-brass/60 ps-3">{item}</li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-brass">{facts.join(' · ')}</p>
              <Link href="/الأتيليه" className="btn">{ar ? 'احجز استشارة العريس' : 'Book a groom consultation'}</Link>
            </div>
          </div>
        </section>
      )}

      {fabrics.length > 0 && (
        <section className="shell py-16 md:py-20">
          <Heading eyebrow={ar ? 'الأقمشة' : 'The cloth'} title={fabricsTitle} />
          <ul className="mt-10 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {fabrics.map((fabric) => (
              <li key={fabric.slug} className="card p-4 md:p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-brass"><bdi>{fabric.mill}</bdi></p>
                <h3 className="mt-3 text-lg">{ar ? fabric.name_ar : fabric.name_en}</h3>
                <p className="mt-2 text-xs text-ink/55"><bdi>{fabric.composition} · {fabric.weight_gsm} gsm</bdi></p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="shell py-16 md:py-20">
          <Heading eyebrow={ar ? 'آراء العملاء' : 'Client words'} title={ar ? 'ما يقوله عملاؤنا' : 'What our clients say'} />
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {reviews.map((review) => (
              <li key={review.n} className="card p-6">
                <blockquote className="text-sm leading-relaxed">{review.quote}</blockquote>
                <p className="mt-4 text-xs text-brass">{review.name}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** Answers come from the constants checkout and returns run on, so they cannot drift from them. */
export async function Faq({ locale }: { locale: Locale }) {
  const ar = locale === 'ar';
  const word = await words(locale);
  const free = formatMoney(FREE_SHIPPING_THRESHOLD_CENTS, locale);
  const fee = formatMoney(COD_FEE_CENTS, locale);
  const built: [string, string][] = ar
    ? [
        ['كيف أحجز قياسًا؟', 'اختر الموعد المناسب من صفحة الأتيليه.'],
        ['ما طرق الدفع المتاحة؟', `الدفع عند الاستلام (برسوم ${fee})، أو التحويل البنكي، أو الدفع في الأتيليه.`],
        ['متى يكون التوصيل مجانيًا؟', `للطلبات من ${free}. أقل من ذلك تُحسب رسوم التوصيل حسب المحافظة وتظهر قبل تأكيد الطلب.`],
        ['ما مدة الإرجاع والاستبدال؟', `${RETURN_WINDOW_DAYS} يومًا من الاستلام، و${DEFECT_WINDOW_DAYS} يومًا لعيوب الصناعة أو القطعة الخطأ. قدّم الطلب من صفحة الإرجاع.`],
      ]
    : [
        ['How do I book a fitting?', 'Pick a time on the Atelier page.'],
        ['How can I pay?', `On delivery (a ${fee} fee applies), by bank transfer, or at the atelier.`],
        ['When is delivery free?', `On orders from ${free}. Below that, the fee depends on the governorate and is shown before you confirm.`],
        ['How long do I have to return or exchange?', `${RETURN_WINDOW_DAYS} days from receipt, and ${DEFECT_WINDOW_DAYS} days for a defect or a wrong piece. Send the request from the Returns page.`],
      ];
  const extra = [1, 2, 3]
    .map((n): [string, string] => [word(`faq.${n}.q`), word(`faq.${n}.a`)])
    .filter(([question, answer]) => question && answer);

  return (
    <section className="shell max-w-3xl py-16 md:py-20">
      <Heading eyebrow={ar ? 'أسئلة شائعة' : 'Questions'} title={ar ? 'قبل أن تطلب' : 'Before you order'} />
      <div className="mt-8 border-t border-stone">
        {[...built, ...extra].map(([question, answer]) => (
          <details key={question} className="faq-item">
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
