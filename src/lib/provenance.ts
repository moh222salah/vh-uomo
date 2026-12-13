/**
 * What is real in this shop, and what is not.
 *
 * The catalogue is a seeded demonstration: the pieces, their stories, prices,
 * sizes and stock exist to show how the storefront works. Every photograph is
 * licensed stock from Pexels, not a photograph of the maison's own garments,
 * clients or atelier. Both facts are stated here as data, so the storefront can
 * show them next to each piece instead of leaving them in a README.
 *
 * When the maison's own catalogue and photography replace these, delete the
 * entries here; anything missing from this file is treated as unreviewed rather
 * than assumed real.
 */
import type { PhotoName } from './imagery';
import type { Locale } from './types';

export type CatalogueStatus = 'demo' | 'unreviewed';

export interface PhotoProvenance {
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
}

const PEXELS_LICENCE = 'Pexels License';
const PEXELS_LICENCE_URL = 'https://www.pexels.com/license/';

const pexels = (sourceUrl: string): PhotoProvenance => ({
  licence: PEXELS_LICENCE,
  licenceUrl: PEXELS_LICENCE_URL,
  sourceUrl,
});

/**
 * The licence and the source page of every photograph on the storefront, as
 * recorded in README.md when the images were downloaded.
 */
export const PHOTO_PROVENANCE: Record<PhotoName, PhotoProvenance> = {
  'hero-fitting': pexels('https://www.pexels.com/photo/a-tailor-measuring-a-client-using-a-tape-measure-6766382/'),
  'atelier-workshop': pexels('https://www.pexels.com/photo/tailor-s-workshop-with-elegant-custom-suits-and-tools-41067767/'),
  'atelier-fabric': pexels('https://www.pexels.com/photo/rolls-of-assorted-fabrics-and-textiles-and-sewing-patterns-inside-tailor-atelier-3965543/'),
  'atelier-fitting': pexels('https://www.pexels.com/photo/a-tailor-measuring-a-man-s-sleeves-6765645/'),
  'studio-ties': pexels('https://www.pexels.com/photo/interior-of-modern-tailor-atelier-or-studio-3965556/'),
  'suit-blue': pexels('https://www.pexels.com/photo/handsome-model-in-dinner-jacket-20440142/'),
  'suit-tuxedo': pexels('https://www.pexels.com/photo/elegant-portrait-of-man-in-a-black-suit-and-bow-tie-34946637/'),
  'overcoat-camel': pexels('https://www.pexels.com/photo/stylish-man-in-beige-overcoat-on-city-street-29571692/'),
  'knit-linen': pexels('https://www.pexels.com/photo/man-in-a-linen-sweatshirt-18312640/'),
  'street-coat': pexels('https://www.pexels.com/photo/a-stylish-man-in-an-overcoat-crossing-the-street-11585501/'),
  'accessories-watch': pexels('https://www.pexels.com/photo/elegant-men-s-fashion-accessories-flat-lay-34150927/'),
  'accessories-shoes': pexels('https://www.pexels.com/photo/elegant-men-s-accessories-in-dramatic-light-36028865/'),
  'suit-grey': pexels('https://www.pexels.com/photo/a-man-in-gray-suit-jacket-14379314/'),
  'suit-plaid-detail': pexels('https://www.pexels.com/photo/man-in-gray-and-black-plaid-suit-jacket-5264948/'),
  'jacket-hanger': pexels('https://www.pexels.com/photo/elegant-black-and-white-suit-jackets-on-display-37987847/'),
  'tailor-jacket': pexels('https://www.pexels.com/photo/bearded-man-holding-a-gray-suit-jacket-with-hanger-6050439/'),
  'turtleneck-white': pexels('https://www.pexels.com/photo/man-in-white-turtleneck-sweater-9154587/'),
  'trousers-folded': pexels('https://www.pexels.com/photo/stack-of-folded-denim-pants-on-the-shelves-6069083/'),
  'pocket-square': pexels('https://www.pexels.com/photo/close-up-of-beige-suit-jacket-with-pocket-square-29998298/'),
  'waistcoat-check': pexels('https://www.pexels.com/photo/a-man-in-checkered-vest-and-pants-standing-on-the-white-background-4975612/'),
};

export interface ProductProvenance {
  status: 'demo';
  /** Why the piece exists in the shop, in one line, for the honesty page. */
  note: { ar: string; en: string };
}

const demo = (ar: string, en: string): ProductProvenance => ({ status: 'demo', note: { ar, en } });

const SEEDED_NOTE = {
  ar: 'اسم وقصة وسعر ومقاسات ومخزون مُدخلة لبناء النموذج، وليست قطعة من مخزون الدار.',
  en: 'Name, story, price, sizes and stock entered to build the demo; not a piece from the maison’s stock.',
};

/** Every product the seed creates. A slug missing here is reported as unreviewed. */
export const PRODUCT_PROVENANCE: Record<string, ProductProvenance> = {
  'ashraf-two-piece-suit': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'cairo-charcoal-flannel-suit': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'barathea-evening-suit': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'chalk-stripe-boardroom-suit': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'camel-cashmere-overcoat': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'ivory-linen-shirt': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'olive-cotton-twill-chino': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'midnight-silk-dinner-jacket': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'made-to-measure-two-piece': demo(
    'تفصيل على المقاس في النموذج: المخزون مُدخل تقديريًا، ولا توجد قياسات عميل محفوظة.',
    'Made to measure in the demo: stock is entered as an estimate and no client measurements are on file.',
  ),
  'made-to-measure-three-piece': demo(
    'تفصيل على المقاس في النموذج: المخزون مُدخل تقديريًا، ولا توجد قياسات عميل محفوظة.',
    'Made to measure in the demo: stock is entered as an estimate and no client measurements are on file.',
  ),
  'occasion-waistcoat': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'merino-roll-neck': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'calf-leather-belt': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
  'silk-pocket-square': demo(SEEDED_NOTE.ar, SEEDED_NOTE.en),
};

export function catalogueStatus(slug: string): CatalogueStatus {
  return PRODUCT_PROVENANCE[slug] ? 'demo' : 'unreviewed';
}

/**
 * The studio set in /public/studio is generated imagery: illustrations of garments that do not
 * exist as stock, not photographs. It has no source page, only a statement of what it is.
 */
export const GENERATED_PROVENANCE = {
  licence: 'Generated illustration (owned by the maison)',
  licenceUrl: '/provenance',
  sourceUrl: null,
} as const;

export function photoProvenance(name: string): PhotoProvenance | typeof GENERATED_PROVENANCE {
  return (PHOTO_PROVENANCE as Record<string, PhotoProvenance>)[name] ?? GENERATED_PROVENANCE;
}

export function isGenerated(name: string): boolean {
  return !(name in PHOTO_PROVENANCE);
}

/** The one-paragraph statement the honesty page and the API both carry. */
export const PROVENANCE_STATEMENT: Record<Locale, { headline: string; body: string }> = {
  ar: {
    headline: 'ما هو حقيقي في هذا المتجر',
    body:
      'هذا المتجر نسخة تعمل من دار VH أومو: الصفحات والسلة والطلب وحجز الأتيليه ولوحة الإدارة وطلب الإرجاع كلها حقيقية وتكتب في قاعدة بيانات. أما الكتالوج بداخله فبيانات تجريبية، والصور صور مخزّنة مرخّصة ليست تصويرًا لمنتجات الدار ولا لعملائها. هذه الصفحة تعرض الحالة لكل قطعة ولكل صورة بدل أن تتركها في الهامش.',
  },
  en: {
    headline: 'What is real in this shop',
    body:
      'This store is a working build of VH Uomo: the pages, the cart, checkout, atelier booking, the admin console and the return request are real and write to a database. The catalogue inside it is demonstration data, and every photograph is licensed stock, not a photograph of the maison’s garments or clients. This page shows the status of each piece and each photograph instead of leaving it in a footnote.',
  },
};

/** What genuinely works, and what is a placeholder. */
export const REAL_ITEMS: Record<Locale, string[]> = {
  ar: [
    'الموقع نفسه: صفحة المنتج، السلة، الطلب، حجز الأتيليه، حساب العميل، لوحة الإدارة، وطلب الإرجاع.',
    'الطلب الذي ترسله يُسجَّل فعلًا برقم طلب، ويُخصم من المخزون في قاعدة البيانات.',
    'المخزون والكميات في قاعدة البيانات حقيقية كأرقام، لكنها أرقام بيانات عرض لا بضاعة في محل.',
    'المقاسات والألوان وأسماء المصانع المذكورة في وصف الأقمشة هي وصف لما يفترضه النموذج، ولم تُشترَ من هذه المصانع لهذا المتجر.',
  ],
  en: [
    'The site itself: product pages, cart, checkout, atelier booking, client account, admin console and the return request.',
    'An order you place is really recorded with an order number and really decrements stock in the database.',
    'Stock counts in the database are real numbers, but they describe demonstration data, not goods on a shelf.',
    'Sizes, colours and the named mills (Vitale Barberis Canonico, Fox Brothers…) describe the cloth the demo assumes; nothing was bought from those mills for this shop.',
  ],
};

export const DEMO_ITEMS: Record<Locale, string[]> = {
  ar: [
    'الكتالوج كله: ١٤ قطعة، بأسمائها وقصصها وأسعارها ومقاساتها ومخزونها.',
    'الصور العشرون كلها صور مخزّنة من Pexels بموجب ترخيص Pexels، وليست تصويرًا لمنتجات الدار.',
    'لا بوابة دفع: الدفع عند الاستلام فقط، والتأكيد يجري على واتساب.',
    'لا شحن فعلي ولا شركة شحن مرتبطة؛ التوصيل يُنسَّق يدويًا في هذه المرحلة.',
  ],
  en: [
    'The whole catalogue: 14 pieces with their names, stories, prices, sizes and stock.',
    'All 20 photographs are licensed stock from Pexels under the Pexels License, not photographs of the maison’s pieces.',
    'No payment gateway: cash on delivery only, confirmed on WhatsApp.',
    'No real shipping and no courier integration; delivery is arranged by hand at this stage.',
  ],
};
