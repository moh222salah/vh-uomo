/**
 * Photography used across the storefront.
 *
 * Every file in /public/images is a WebP generated from a Pexels photograph that is
 * free for commercial use under the Pexels License (https://www.pexels.com/license/).
 * The licence and the source page of each photograph are recorded in README.md.
 * The photographs are licensed stock: they illustrate the category of each garment,
 * they are not photographs of VH Uomo stock or of VH Uomo clients.
 */

export type PhotoName =
  | 'hero-fitting'
  | 'atelier-workshop'
  | 'atelier-fabric'
  | 'atelier-fitting'
  | 'studio-ties'
  | 'suit-blue'
  | 'suit-tuxedo'
  | 'overcoat-camel'
  | 'knit-linen'
  | 'street-coat'
  | 'accessories-watch'
  | 'accessories-shoes'
  | 'suit-grey'
  | 'suit-plaid-detail'
  | 'jacket-hanger'
  | 'tailor-jacket'
  | 'turtleneck-white'
  | 'trousers-folded'
  | 'pocket-square'
  | 'waistcoat-check';

export type Photo = {
  name: PhotoName;
  widths: number[];
  width: number;
  height: number;
  alt: { en: string; ar: string };
};

const portrait = (name: PhotoName, alt: Photo['alt']): Photo => ({
  name,
  widths: [800, 400],
  width: 800,
  height: 1000,
  alt,
});

const landscape = (name: PhotoName, alt: Photo['alt']): Photo => ({
  name,
  widths: [1200, 600],
  width: 1200,
  height: 800,
  alt,
});

export const photos: Record<PhotoName, Photo> = {
  'hero-fitting': {
    name: 'hero-fitting',
    widths: [1200, 600],
    width: 1200,
    height: 1500,
    alt: {
      en: 'A tailor measuring a client with a tape measure in a fitting room, a finished jacket on the mannequin beside them',
      ar: 'خيّاط يأخذ مقاسات عميل بشريط قياس في غرفة القياس، وبجواره جاكيت مكتمل على المانيكان',
    },
  },
  'atelier-workshop': landscape('atelier-workshop', {
    en: 'A tailor workshop with finished suits on display, a cutting table and rolls of cloth',
    ar: 'ورشة خياطة ببدل مكتملة معروضة وطاولة قص وأثواب ملفوفة',
  }),
  'atelier-fabric': landscape('atelier-fabric', {
    en: 'Rolls of suiting cloth and paper patterns on the shelves of a tailor atelier',
    ar: 'أثواب بدل وأنماط ورقية على أرفف أتيليه خياطة',
  }),
  'atelier-fitting': landscape('atelier-fitting', {
    en: 'Two tailors measuring a jacket on a client in the atelier',
    ar: 'خيّاطان يقيسان جاكيت على عميل داخل الأتيليه',
  }),
  'studio-ties': portrait('studio-ties', {
    en: 'A bright atelier studio with shirts and ties arranged on rails',
    ar: 'استوديو أتيليه مضيء بقمصان وكرافات مرتبة على حوامل',
  }),
  'suit-blue': portrait('suit-blue', {
    en: 'A man wearing a navy single-breasted jacket with a white shirt open at the collar',
    ar: 'رجل يرتدي جاكيت كحلي بصف واحد وقميص أبيض مفتوح الياقة',
  }),
  'suit-tuxedo': portrait('suit-tuxedo', {
    en: 'A man in a black evening suit with a bow tie',
    ar: 'رجل ببدلة سهرة سوداء وربطة عنق فراشة',
  }),
  'overcoat-camel': portrait('overcoat-camel', {
    en: 'A man in a camel double-breasted overcoat on a city street',
    ar: 'رجل يرتدي بالطو كامل من الصوف بلون الجمل في شارع بالمدينة',
  }),
  'knit-linen': portrait('knit-linen', {
    en: 'A man in a light natural-fibre shirt, close crop',
    ar: 'رجل يرتدي قميصًا فاتحًا من ألياف طبيعية، لقطة قريبة',
  }),
  'street-coat': portrait('street-coat', {
    en: 'A man in a long pale coat crossing a city street',
    ar: 'رجل بمعطف فاتح طويل يعبر شارعًا في المدينة',
  }),
  'accessories-watch': portrait('accessories-watch', {
    en: 'A flat lay of a leather belt, a watch and a bottle of fragrance on tan cloth',
    ar: 'ترتيب مسطح لحزام جلد وساعة وزجاجة عطر على قماش بلون الجلد',
  }),
  'accessories-shoes': portrait('accessories-shoes', {
    en: 'Black leather shoes and a belt arranged on a wooden floor in low light',
    ar: 'حذاء جلد أسود وحزام مرتبان على أرضية خشبية في إضاءة خافتة',
  }),
  'suit-grey': portrait('suit-grey', {
    en: 'A man in a grey worsted suit against a dark backdrop',
    ar: 'رجل ببدلة صوف رمادية على خلفية داكنة',
  }),
  'suit-plaid-detail': portrait('suit-plaid-detail', {
    en: 'Close crop of a grey checked suit jacket, waistcoat and silk tie',
    ar: 'لقطة قريبة لجاكيت بدلة رمادي مقلّم مع صدرية وكرافة حرير',
  }),
  'jacket-hanger': portrait('jacket-hanger', {
    en: 'A black evening jacket on a hanger against a plain wall',
    ar: 'جاكيت سهرة أسود على شماعة أمام حائط سادة',
  }),
  'tailor-jacket': portrait('tailor-jacket', {
    en: 'A tailor holding a finished grey jacket on a hanger in the shop',
    ar: 'خيّاط يحمل جاكيت رمادي مكتمل على شماعة داخل المحل',
  }),
  'turtleneck-white': portrait('turtleneck-white', {
    en: 'A man wearing a white merino roll neck',
    ar: 'رجل يرتدي سويتر ميرينو أبيض برقبة عالية',
  }),
  'trousers-folded': portrait('trousers-folded', {
    en: 'Folded cotton trousers stacked on a shop shelf',
    ar: 'بناطيل قطنية مطوية ومرتبة على رف في المحل',
  }),
  'pocket-square': portrait('pocket-square', {
    en: 'Close crop of a tan jacket with a folded silk pocket square',
    ar: 'لقطة قريبة لجاكيت بلون الجملي مع منديل جيب حرير مطوي',
  }),
  'waistcoat-check': portrait('waistcoat-check', {
    en: 'A man in a checked waistcoat and matching trousers',
    ar: 'رجل يرتدي صدرية مقلّمة وبنطالًا مطابقًا',
  }),
};

const productPhotos: Record<string, PhotoName> = {
  'ashraf-two-piece-suit': 'suit-blue',
  'cairo-charcoal-flannel-suit': 'suit-grey',
  'barathea-evening-suit': 'suit-tuxedo',
  'chalk-stripe-boardroom-suit': 'suit-plaid-detail',
  'camel-cashmere-overcoat': 'overcoat-camel',
  'ivory-linen-shirt': 'knit-linen',
  'olive-cotton-twill-chino': 'trousers-folded',
  'midnight-silk-dinner-jacket': 'jacket-hanger',
  'made-to-measure-two-piece': 'hero-fitting',
  'made-to-measure-three-piece': 'tailor-jacket',
  'occasion-waistcoat': 'waistcoat-check',
  'merino-roll-neck': 'turtleneck-white',
  'calf-leather-belt': 'accessories-shoes',
  'silk-pocket-square': 'pocket-square',
};

const collectionPhotos: Record<string, PhotoName> = {
  'formal-suits': 'suit-blue',
  tailoring: 'hero-fitting',
  'smart-casual': 'overcoat-camel',
  evening: 'suit-tuxedo',
  casual: 'street-coat',
  'occasion-wear': 'atelier-fabric',
  lifestyle: 'accessories-watch',
};

export function productPhoto(slug: string): Photo {
  return photos[productPhotos[slug] ?? 'studio-ties'];
}

export function collectionPhoto(slug: string): Photo {
  return photos[collectionPhotos[slug] ?? 'studio-ties'];
}

export function photoSrcSet(photo: Photo): string {
  return photo.widths.map((width) => `/images/${photo.name}-${width}.webp ${width}w`).join(', ');
}

export function photoSrc(photo: Photo): string {
  return `/images/${photo.name}-${photo.widths[0]}.webp`;
}
