import type { Metadata } from 'next';
import Link from 'next/link';
import { listCollections, listProducts } from '@/lib/catalog';
import { getLocale, pick } from '@/lib/i18n';
import { formatMoney } from '@/lib/money';
import { collectionPhoto, productPhoto } from '@/lib/imagery';
import {
  catalogueStatus, DEMO_ITEMS, PHOTO_PROVENANCE, PROVENANCE_STATEMENT, REAL_ITEMS,
} from '@/lib/provenance';
import type { Locale } from '@/lib/types';
import { pageMetadata, sectionPhoto } from '@/lib/seo';
import { seoCopy } from '@/lib/seo-copy';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = seoCopy('/provenance', locale);
  const photo = sectionPhoto('studio-ties');
  return pageMetadata({
    internal: '/provenance',
    locale,
    title: copy.title,
    description: copy.description,
    photo,
    photoAlt: photo.alt[locale],
  });
}

const COPY: Record<Locale, {
  eyebrow: string;
  lead: string;
  realTitle: string;
  demoTitle: string;
  piecesTitle: string;
  piecesIntro: string;
  columns: { piece: string; collection: string; price: string; status: string; photo: string };
  statusDemo: string;
  statusUnreviewed: string;
  photoStock: string;
  unreviewedTitle: string;
  unreviewedBody: string;
  photosTitle: string;
  photosIntro: string;
  photoColumns: { file: string; licence: string; source: string };
  updateTitle: string;
  updateBody: string;
  links: { collections: string; returns: string };
}> = {
  ar: {
    eyebrow: 'الشفافية',
    lead:
      'قبل أن تطلب شيئًا، يحق لك أن تعرف ما هو حقيقي هنا. الكتالوج بيانات عرض، والصور صور مخزّنة، وما حولهما من صفحات وطلب وإدارة يعمل فعليًا.',
    realTitle: 'ما يعمل فعليًا',
    demoTitle: 'ما هو تجريبي',
    piecesTitle: 'حالة كل قطعة',
    piecesIntro: 'كل قطعة في المتجر اليوم، وحالتها كما هي مسجّلة في بيانات المتجر.',
    columns: { piece: 'القطعة', collection: 'المجموعة', price: 'السعر', status: 'الحالة', photo: 'الصورة' },
    statusDemo: 'بيانات تجريبية',
    statusUnreviewed: 'غير مُصنّفة',
    photoStock: 'صورة مخزّنة',
    unreviewedTitle: 'قطعة لم تُراجع حالتها بعد',
    unreviewedBody:
      'هذه القطع موجودة في المتجر وليست في ملف الحالة. لا نفترض أنها حقيقية ولا أنها تجريبية؛ الفريق يراجعها. لو أضفت قطعة جديدة، أضف حالتها إلى هذا الملف.',
    photosTitle: 'الصور ومصادرها',
    photosIntro:
      'كل صورة على الموقع، وترخيصها، وصفحتها الأصلية. الصور مرخّصة للاستخدام التجاري بموجب ترخيص Pexels، وذكر المصدر هنا للتوثيق لا لأنه مطلوب.',
    photoColumns: { file: 'الصورة', licence: 'الترخيص', source: 'المصدر' },
    updateTitle: 'كيف تُحدَّث هذه الصفحة',
    updateBody:
      'عندما تدخل قطع الدار الحقيقية وصورها: تُحذف بيانات العرض من الكتالوج، وتُحذف سطورها من ملف الحالة هذا، فيصبح الجدول أعلاه قائمة القطع الحقيقية. وأي قطعة تظهر في المتجر ولا تُذكر هنا تظهر تلقائيًا في قائمة «لم تُراجع حالتها» بدل أن تُعدّ حقيقية.',
    links: { collections: 'تصفّح المجموعات', returns: 'الإرجاع والاستبدال' },
  },
  en: {
    eyebrow: 'Transparency',
    lead:
      'Before you order anything, you should know what is real here. The catalogue is demonstration data, the photographs are licensed stock, and the pages, ordering and admin around them really work.',
    realTitle: 'What really works',
    demoTitle: 'What is demonstration data',
    piecesTitle: 'The status of each piece',
    piecesIntro: 'Every piece in the shop today, with the status recorded in the shop’s own data.',
    columns: { piece: 'Piece', collection: 'Collection', price: 'Price', status: 'Status', photo: 'Photograph' },
    statusDemo: 'Demo data',
    statusUnreviewed: 'Unreviewed',
    photoStock: 'Stock photo',
    unreviewedTitle: 'A piece whose status has not been reviewed',
    unreviewedBody:
      'These pieces are in the shop but not in the status file. We do not assume they are real or demo; the team reviews them. When a piece is added, add its status to that file.',
    photosTitle: 'The photographs and their sources',
    photosIntro:
      'Every image on the site, its licence and its original page. The photographs are licensed for commercial use under the Pexels License; the source is recorded here for traceability, not because it is required.',
    photoColumns: { file: 'Image', licence: 'Licence', source: 'Source' },
    updateTitle: 'How this page gets updated',
    updateBody:
      'When the maison’s own pieces and photography arrive: the demo data leaves the catalogue and its lines leave the status file, so the table above becomes the real catalogue. Any piece that appears in the shop without a line here shows up under “unreviewed” instead of being counted as real.',
    links: { collections: 'Browse the collections', returns: 'Returns and exchanges' },
  },
};

export default async function ProvenancePage() {
  const locale = await getLocale();
  const copy = COPY[locale];
  const statement = PROVENANCE_STATEMENT[locale];

  const [products, collections] = await Promise.all([listProducts({ limit: 60 }), listCollections()]);
  const collectionNames = new Map(collections.map((collection) => [collection.slug, collection]));

  const rows = products.map((product) => {
    const status = catalogueStatus(product.slug);
    const photo = productPhoto(product.slug);
    return {
      slug: product.slug,
      name: pick(product as unknown as Record<string, unknown>, 'name', locale),
      collection: (() => {
        const collection = collectionNames.get(product.collection_slug);
        return collection ? pick(collection as unknown as Record<string, unknown>, 'name', locale) : product.collection_slug;
      })(),
      price: formatMoney(product.price_cents, locale),
      status,
      photo: photo.name,
      photoSource: PHOTO_PROVENANCE[photo.name]?.sourceUrl ?? null,
    };
  });

  const unreviewed = rows.filter((row) => row.status === 'unreviewed');
  const usedPhotos = new Set<string>(rows.map((row) => row.photo));
  for (const collection of collections) usedPhotos.add(collectionPhoto(collection.slug).name);

  const photoRows = Object.entries(PHOTO_PROVENANCE)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, provenance]) => ({ name, ...provenance, used: usedPhotos.has(name) }));

  return (
    <div className="shell py-12 md:py-16">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 className="mt-4 text-3xl leading-tight md:text-5xl">{statement.headline}</h1>
      <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink/70">{copy.lead}</p>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/55">{statement.body}</p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <section aria-labelledby="provenance-real" className="border border-jade/30 p-5">
          <h2 id="provenance-real" className="text-lg leading-[1.6] text-jade">{copy.realTitle}</h2>
          <ul className="mt-4 space-y-2.5 ps-5 text-sm leading-relaxed text-ink/70">
            {REAL_ITEMS[locale].map((item) => (
              <li key={item} className="list-disc marker:text-jade">{item}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="provenance-demo" className="border border-clay/30 p-5">
          <h2 id="provenance-demo" className="text-lg leading-[1.6] text-clay">{copy.demoTitle}</h2>
          <ul className="mt-4 space-y-2.5 ps-5 text-sm leading-relaxed text-ink/70">
            {DEMO_ITEMS[locale].map((item) => (
              <li key={item} className="list-disc marker:text-clay">{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="provenance-pieces" className="mt-12 border-t border-stone pt-8">
        <h2 id="provenance-pieces" className="text-xl leading-[1.6] md:text-2xl">{copy.piecesTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">{copy.piecesIntro}</p>

        <table className="mt-6 w-full border-collapse text-[12.5px] leading-relaxed">
          <caption className="sr-only">{copy.piecesTitle}</caption>
          <thead>
            <tr className="border-b border-stone text-[10px] uppercase tracking-[0.16em] text-ink/50">
              <th scope="col" className="py-2 pe-3 text-start font-normal">{copy.columns.piece}</th>
              <th scope="col" className="py-2 pe-3 text-start font-normal">{copy.columns.collection}</th>
              <th scope="col" className="py-2 pe-3 text-start font-normal">{copy.columns.price}</th>
              <th scope="col" className="py-2 text-start font-normal">{copy.columns.status}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug} className="border-b border-stone/60 align-top">
                <td className="py-3 pe-3">
                  <Link href={`/المنتج/${row.slug}`} className="underline decoration-stone underline-offset-4">
                    {row.name}
                  </Link>
                  <span className="mt-1 block text-[11px] text-ink/45" dir="ltr">{row.slug}</span>
                </td>
                <td className="py-3 pe-3 text-ink/60">{row.collection}</td>
                <td className="py-3 pe-3 whitespace-nowrap text-ink/60">{row.price}</td>
                <td className="py-3">
                  <span
                    className={`inline-block border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${
                      row.status === 'demo' ? 'border-clay/40 text-clay' : 'border-brass/50 text-brass'
                    }`}
                  >
                    {row.status === 'demo' ? copy.statusDemo : copy.statusUnreviewed}
                  </span>
                  <span className="mt-1 block text-[11px] text-ink/45">
                    {copy.photoStock}:{' '}
                    {row.photoSource ? (
                      <a
                        href={row.photoSource}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block whitespace-nowrap underline"
                        dir="ltr"
                      >
                        {row.photo}
                      </a>
                    ) : (
                      <span className="inline-block whitespace-nowrap" dir="ltr">{row.photo}</span>
                    )}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {unreviewed.length > 0 ? (
          <div className="mt-6 border border-brass/40 p-4">
            <h3 className="text-base leading-[1.6] text-brass">{copy.unreviewedTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/65">{copy.unreviewedBody}</p>
            <ul className="mt-2 ps-5 text-sm text-ink/70">
              {unreviewed.map((row) => (
                <li key={row.slug} className="list-disc marker:text-brass" dir="ltr">{row.slug}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="provenance-photos" className="mt-12 border-t border-stone pt-8">
        <h2 id="provenance-photos" className="text-xl leading-[1.6] md:text-2xl">{copy.photosTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/70">{copy.photosIntro}</p>
        <table className="mt-6 w-full border-collapse text-[12px] leading-relaxed">
          <caption className="sr-only">{copy.photosTitle}</caption>
          <thead>
            <tr className="border-b border-stone text-[10px] uppercase tracking-[0.16em] text-ink/50">
              <th scope="col" className="py-2 pe-3 text-start font-normal">{copy.photoColumns.file}</th>
              <th scope="col" className="py-2 pe-3 text-start font-normal">{copy.photoColumns.licence}</th>
              <th scope="col" className="py-2 text-start font-normal">{copy.photoColumns.source}</th>
            </tr>
          </thead>
          <tbody>
            {photoRows.map((photo) => (
              <tr key={photo.name} className="border-b border-stone/60 align-top">
                <td className="py-2.5 pe-3" dir="ltr">
                  {photo.name}
                  {photo.used ? null : <span className="ms-2 text-[10px] text-ink/35">(unused)</span>}
                </td>
                <td className="py-2.5 pe-3 text-ink/60">
                  <a href={photo.licenceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                    {photo.licence}
                  </a>
                </td>
                <td className="py-2.5">
                  <a
                    href={photo.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brass underline"
                    dir="ltr"
                  >
                    pexels.com
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="provenance-update" className="mt-12 border-t border-stone pt-8">
        <h2 id="provenance-update" className="text-base leading-[1.6]">{copy.updateTitle}</h2>
        <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-ink/55">{copy.updateBody}</p>
        <p className="mt-6 flex flex-wrap gap-5 text-[12px]">
          <Link href="/المجموعات" className="underline">{copy.links.collections}</Link>
          <Link href="/الإرجاع" className="underline">{copy.links.returns}</Link>
        </p>
      </section>
    </div>
  );
}
