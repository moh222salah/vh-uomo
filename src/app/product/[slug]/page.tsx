import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AddToCartForm from '@/components/AddToCartForm';
import { getProduct, listProducts } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import { getLocale, pick, t } from '@/lib/i18n';
import { WhatsAppMessage } from '@/components/WhatsAppContext';
import { photoSrc, photoSrcSet, productPhoto } from '@/lib/imagery';
import ProductGallery from '@/components/ProductGallery';
import ProductCard from '@/components/ProductCard';
import SizeGuide from '@/components/SizeGuide';
import BuyBar from '@/components/BuyBar';
import Reveal from '@/components/Reveal';
import { FREE_SHIPPING_THRESHOLD_CENTS, COD_FEE_CENTS, SHIPPING_BANDS, type ShippingZone } from '@/lib/pricing';
import { shopWhatsAppNumber, whatsAppHref } from '@/lib/whatsapp';
import JsonLd from '@/components/JsonLd';
import { breadcrumbLd, pageMetadata, productLd } from '@/lib/seo';
import { publicPath } from '@/lib/routes';
import { absoluteUrl } from '@/lib/seo';
import { catalogueStatus } from '@/lib/provenance';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProduct(slug);
  if (!detail) return { title: 'Piece', robots: { index: false, follow: false } };
  const locale = await getLocale();
  const name = pick(detail.product as unknown as Record<string, unknown>, 'name', locale);
  const summary = pick(detail.product as unknown as Record<string, unknown>, 'summary', locale);
  const photo = productPhoto(detail.product.slug);
  return pageMetadata({
    internal: `/product/${slug}`,
    locale,
    title: name,
    description: summary,
    photo,
    photoAlt: photo.alt[locale],
  });
}

const ZONE_NAMES: Record<ShippingZone, { en: string; ar: string }> = {
  cairo: { en: 'Greater Cairo', ar: 'القاهرة الكبرى' },
  delta: { en: 'Alexandria, Delta and Canal', ar: 'الإسكندرية والدلتا والقناة' },
  upper: { en: 'Upper Egypt', ar: 'الصعيد' },
  remote: { en: 'Red Sea, Sinai and Matrouh', ar: 'البحر الأحمر وسيناء ومطروح' },
};

const SEASONS_AR: Record<string, string> = { 'All season': 'كل المواسم', Winter: 'الشتاء', Summer: 'الصيف', Evening: 'السهرة' };

/** General care by fibre. The label sewn into the garment always comes first. */
function careNotes(composition: string, ar: boolean): string[] {
  const fibre = composition.toLowerCase();
  if (fibre.includes('silk')) {
    return ar
      ? ['تنظيف جاف عند متخصص', 'يُعلّق على شماعة عريضة', 'يُبعد عن العطر والماء المباشر', 'يُكوى بالبخار من بعيد']
      : ['Specialist dry clean only', 'Hang on a broad-shouldered hanger', 'Keep scent and water off the cloth', 'Steam from a distance'];
  }
  if (fibre.includes('wool') || fibre.includes('cashmere')) {
    return ar
      ? ['فرشاة ناعمة بعد كل ارتداء', 'راحة يوم كامل بين مرتين', 'بخار بدل المكواة المباشرة', 'تنظيف جاف على فترات متباعدة']
      : ['Brush softly after each wear', 'Rest a full day between wears', 'Steam rather than press', 'Dry clean sparingly'];
  }
  return ar
    ? ['غسيل بارد حسب بطاقة القطعة', 'تجفيف في الظل', 'كيّ وهي رطبة قليلًا', 'بدون مبيضات']
    : ['Cool wash as the label directs', 'Dry in the shade', 'Press while slightly damp', 'No bleach'];
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getProduct(slug);
  if (!detail) notFound();
  const locale = await getLocale();
  const { product, fabric, collection } = detail;
  // The database returns sizes alphabetically (L, M, S); show them in wearing order.
  const SIZE_ORDER = ['S', 'M', 'L', 'XL', 'XXL'];
  const variants = [...detail.variants].sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size));
  const name = pick(product as unknown as Record<string, unknown>, 'name', locale);
  const summary = pick(product as unknown as Record<string, unknown>, 'summary', locale);
  const photo = productPhoto(product.slug);
  const pieceUrl = absoluteUrl(encodeURI(publicPath(`/product/${product.slug}`, locale)));
  const demo = catalogueStatus(product.slug) === 'demo';
  const inStock = variants.some((variant) => variant.stock > 0);
  const ar = locale === 'ar';
  const price = formatMoney(product.price_cents, locale);
  const number = shopWhatsAppNumber();
  const collectionName = collection ? pick(collection as unknown as Record<string, unknown>, 'name', locale) : null;
  const sizes = [...new Set(variants.map((variant) => variant.size))];
  const colours = [...new Map(variants.map((variant) => [variant.color_hex, ar ? variant.color_ar : variant.color_en]))];
  const num = (value: number) => new Intl.NumberFormat(ar ? 'ar-EG' : 'en-EG').format(value);
  const days = (value: number) => (ar ? (value === 1 ? 'يوم واحد' : value === 2 ? 'يومان' : `${num(value)} أيام`) : `${value} ${value === 1 ? 'day' : 'days'}`);

  const views = [{ label: ar ? 'القطعة كاملة' : 'Full view', x: 50, y: 50, scale: 1 }];
  if (!photo.name.startsWith('detail-')) {
    views.push(
      { label: ar ? 'الياقة والكرافتة' : 'Lapel and tie', x: 50, y: 16, scale: 2.2 },
      { label: ar ? 'جيب الصدر' : 'Breast pocket', x: 68, y: 30, scale: 2.6 },
      { label: ar ? 'الأزرار والقماش' : 'Buttoning and cloth', x: 50, y: 62, scale: 2.4 },
    );
  }

  // EU tailoring sizes are half the chest in centimetres; the trouser runs 12 cm under it.
  const tailored = sizes.every((size) => /^\d{2}$/.test(size) && Number(size) >= 44);
  const tops = sizes.every((size) => ['S', 'M', 'L', 'XL', 'XXL'].includes(size));
  const TOP_CHEST: Record<string, string> = { S: '92–96', M: '97–101', L: '102–106', XL: '107–112', XXL: '113–118' };
  const guide = tailored
    ? {
        head: ar ? ['المقاس', 'محيط الصدر (سم)', 'وسط البنطلون (سم)'] : ['Size', 'Chest (cm)', 'Trouser waist (cm)'],
        rows: sizes.map((size) => [size, String(Number(size) * 2), String(Number(size) * 2 - 12)]),
      }
    : tops
      ? {
          head: ar ? ['المقاس', 'محيط الصدر (سم)'] : ['Size', 'Chest (cm)'],
          rows: ['S', 'M', 'L', 'XL', 'XXL'].filter((size) => sizes.includes(size)).map((size) => [size, TOP_CHEST[size]!]),
        }
      : null;

  const others = (await listProducts({ limit: 60 })).filter((item) => item.id !== product.id);
  const related = [
    ...others.filter((item) => item.collection_slug === product.collection_slug),
    ...others.filter((item) => item.collection_slug !== product.collection_slug),
  ].slice(0, 4);

  const specs: [string, string][] = [
    ...(collectionName ? [[ar ? 'المجموعة' : 'Collection', collectionName] as [string, string]] : []),
    [ar ? 'النوع' : 'Make', product.made_to_measure ? t(locale, 'product.mtm') : ar ? 'جاهزة' : 'Ready to wear'],
    ...(fabric
      ? ([
          [t(locale, 'product.fabric'), ar ? fabric.name_ar : fabric.name_en],
          [ar ? 'دار النسيج' : 'Mill', fabric.mill],
          [t(locale, 'product.composition'), fabric.composition],
          [t(locale, 'product.weight'), `${fabric.weight_gsm} g/m²`],
          [t(locale, 'product.season'), ar ? (SEASONS_AR[fabric.season] ?? fabric.season) : fabric.season],
        ] as [string, string][])
      : []),
    [ar ? 'الألوان' : 'Colours', colours.map(([, label]) => label).join(ar ? '، ' : ', ')],
    [ar ? 'المقاسات' : 'Sizes', sizes.join(' · ')],
  ];
  const waText =
    locale === 'ar'
      ? `مرحباً، أستفسر عن ${name} (${formatMoney(product.price_cents, 'ar')}) — ${pieceUrl}`
      : `Hello, I would like to ask about ${name} (${formatMoney(product.price_cents, 'en')}) — ${pieceUrl}`;
  const structuredData = [
    productLd({
      name,
      description: summary,
      slug: product.slug,
      sku: variants[0]?.sku ?? product.slug,
      category: collection ? pick(collection as unknown as Record<string, unknown>, 'name', locale) : null,
      photo,
      priceCents: product.price_cents,
      inStock,
      demo,
    }),
    breadcrumbLd(
      [
        { internal: '/', name: locale === 'ar' ? 'الرئيسية' : 'Home' },
        { internal: '/collections', name: t(locale, 'collections.title') },
        ...(collection
          ? [
              {
                internal: `/collections/${collection.slug}`,
                name: pick(collection as unknown as Record<string, unknown>, 'name', locale),
              },
            ]
          : []),
        { internal: `/product/${product.slug}`, name },
      ],
      locale,
    ),
  ];

  return (
    <>
      <WhatsAppMessage text={waText} />
      <div className="shell pdp">
        <JsonLd data={structuredData} />
        <nav className="text-[11px] uppercase tracking-[0.18em] text-ink/50">
          <Link href="/المجموعات" className="hover:text-brass">{t(locale, 'collections.title')}</Link>
          {collection ? (
            <>
              <span className="mx-2">/</span>
              <Link href={`/المجموعات/${collection.slug}`} className="hover:text-brass">{collectionName}</Link>
            </>
          ) : null}
          <span className="mx-2">/</span>
          <span className="text-ink/80">{name}</span>
        </nav>

        <div className="pdp-grid">
          <div className="pdp-media">
            <ProductGallery
              src={photoSrc(photo)}
              srcSet={photoSrcSet(photo)}
              alt={photo.alt[locale]}
              views={views}
              labels={{
                expand: ar ? 'تكبير الصورة' : 'View full screen',
                close: ar ? 'إغلاق' : 'Close',
                previous: ar ? 'السابق' : 'Previous',
                next: ar ? 'التالي' : 'Next',
              }}
            />
          </div>

          <div>
            {collectionName ? <p className="eyebrow">{collectionName}</p> : null}
            <h1 className="gradient-text mt-4 text-4xl leading-tight md:text-5xl">{name}</h1>
            <p className="numeral mt-4 text-2xl text-brass">{price}</p>
            <p className="mt-1 text-[11px] text-ink/50">{ar ? 'السعر شامل ضريبة القيمة المضافة' : 'Price includes VAT'}</p>
            <p className="mt-5 text-sm leading-relaxed text-ink/70">{summary}</p>

            <div id="pdp-buy">
              <AddToCartForm
                locale={locale}
                priceCents={product.price_cents}
                sizeGuide={
                  guide ? (
                    <SizeGuide
                      title={ar ? 'دليل المقاسات' : 'Size guide'}
                      note={ar ? 'مقاسات أوروبية استرشادية على مقاس الجسم. لو بين مقاسين احجز قياسًا في الأتيليه.' : 'Indicative European body sizes. Between two sizes? Book a fitting at the atelier.'}
                      close={ar ? 'إغلاق' : 'Close'}
                      head={guide.head}
                      rows={guide.rows}
                    />
                  ) : null
                }
                variants={variants.map((variant) => ({
                  id: variant.id,
                  size: variant.size,
                  colorEn: variant.color_en,
                  colorAr: variant.color_ar,
                  colorHex: variant.color_hex,
                  stock: variant.stock,
                  sku: variant.sku,
                }))}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              {number ? (
                <a className="btn btn-ghost" href={whatsAppHref(number, waText)} target="_blank" rel="noopener noreferrer">
                  {ar ? 'اسأل على واتساب' : 'Ask on WhatsApp'}
                </a>
              ) : null}
              <Link href={`/الأتيليه?product=${product.slug}`} className="btn btn-ghost">{t(locale, 'home.hero.secondary')}</Link>
            </div>

            <ul className="pdp-promises">
              <li>
                <b>{product.price_cents >= FREE_SHIPPING_THRESHOLD_CENTS ? (ar ? 'توصيل مجاني' : 'Free delivery') : ar ? 'توصيل لكل المحافظات' : 'Delivery across Egypt'}</b>
                <span>{ar ? `خلال ${days(SHIPPING_BANDS.cairo.days)} للقاهرة الكبرى` : `${days(SHIPPING_BANDS.cairo.days)} to Greater Cairo`}{product.made_to_measure ? (ar ? ' بعد انتهاء التفصيل' : ' once made') : ''}</span>
              </li>
              <li>
                <b>{product.made_to_measure ? (ar ? 'ضمان العيوب' : 'Defects put right') : ar ? 'إرجاع خلال ١٤ يومًا' : '14-day returns'}</b>
                <span>{product.made_to_measure ? (ar ? 'يُصلح أو يُعاد تفصيله مجانًا' : 'Repaired or re-cut free') : ar ? 'بحالتها وبعلاماتها' : 'Unworn, tags on'}</span>
              </li>
              <li>
                <b>{ar ? 'الدفع عند الاستلام' : 'Cash on delivery'}</b>
                <span>{ar ? `رسوم ${formatMoney(COD_FEE_CENTS, locale)}` : `${formatMoney(COD_FEE_CENTS, locale)} fee`}</span>
              </li>
            </ul>

            <div className="pdp-folds">
              <details open>
                <summary>{ar ? 'قصة القطعة' : 'The story'}</summary>
                <p>{pick(product as unknown as Record<string, unknown>, 'story', locale)}</p>
              </details>
              <details open>
                <summary>{ar ? 'المواصفات' : 'Specifications'}</summary>
                <dl className="pdp-specs">
                  {specs.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </details>
              {fabric ? (
                <details>
                  <summary>{ar ? 'العناية' : 'Care'}</summary>
                  <ul className="pdp-care">
                    {careNotes(fabric.composition, ar).map((note) => <li key={note}>{note}</li>)}
                  </ul>
                  <p className="text-xs">{ar ? 'إرشادات عامة حسب الخامة، وبطاقة القطعة هي المرجع.' : 'General guidance by fibre; the garment label takes priority.'}</p>
                </details>
              ) : null}
              <details>
                <summary>{ar ? 'التوصيل والإرجاع' : 'Delivery and returns'}</summary>
                <dl className="pdp-specs">
                  {Object.entries(SHIPPING_BANDS).map(([zone, band]) => (
                    <div key={zone}>
                      <dt>{ZONE_NAMES[zone as ShippingZone][locale]}</dt>
                      <dd>
                        {days(band.days)} · {product.price_cents >= FREE_SHIPPING_THRESHOLD_CENTS ? (ar ? 'مجانًا' : 'free') : formatMoney(band.cents, locale)}
                      </dd>
                    </div>
                  ))}
                </dl>
                <Link href="/returns" className="pdp-link mt-4 inline-block">{ar ? 'سياسة الإرجاع والاستبدال' : 'Returns and exchanges'}</Link>
              </details>
            </div>
            <Link href="/المصدر" className="pdp-link mt-6 inline-block">{t(locale, 'product.provenance')} →</Link>
          </div>
        </div>

        {fabric ? (
          <Reveal>
            <section className="pdp-cloth">
              <div>
                <p className="eyebrow">{ar ? 'القماش' : 'The cloth'}</p>
                <h2 className="mt-4 text-3xl md:text-[2.6rem]">{ar ? fabric.name_ar : fabric.name_en}</h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/65">{ar ? fabric.note_ar : fabric.note_en}</p>
              </div>
              <dl>
                <div>
                  <dt>{ar ? 'دار النسيج' : 'Mill'}</dt>
                  <dd>{fabric.mill}</dd>
                </div>
                <div>
                  <dt>{t(locale, 'product.composition')}</dt>
                  <dd dir="ltr">{fabric.composition}</dd>
                </div>
                <div>
                  <dt>{t(locale, 'product.weight')} · {fabric.weight_gsm} g/m²</dt>
                  <dd>
                    <span className="pdp-meter" aria-hidden>
                      <i style={{ width: `${Math.min(100, Math.max(8, ((fabric.weight_gsm - 150) / 300) * 100))}%` }} />
                    </span>
                    <span className="pdp-meter-ends">
                      <small>{ar ? 'خفيف' : 'Light'}</small>
                      <small>{ar ? 'ثقيل' : 'Heavy'}</small>
                    </span>
                  </dd>
                </div>
              </dl>
            </section>
          </Reveal>
        ) : null}

        <section className="mt-24">
          <p className="eyebrow">{ar ? 'اخترنا لك' : 'Selected for you'}</p>
          <h2 className="mt-4 text-3xl md:text-[2.6rem]">{ar ? 'قد يعجبك أيضًا' : 'You may also like'}</h2>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} locale={locale} />
            ))}
          </div>
        </section>
      </div>
      <BuyBar name={name} price={price} action={ar ? 'اختر المقاس' : 'Choose size'} targetId="pdp-buy" />
    </>
  );
}
