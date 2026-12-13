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

export type StudioName =
  | 'burgundy' | 'camel' | 'check' | 'dove' | 'emerald' | 'ivory'
  | 'midnight' | 'olive' | 'plum' | 'royal' | 'rust' | 'velvet'
  | 'detail-pocket' | 'detail-shoes' | 'room' | 'room-left' | 'room-right';

export type Photo = {
  name: PhotoName | StudioName;
  /** Files of the generated studio set live in /public/studio, not /public/images. */
  studio?: true;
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

const studio = (name: StudioName, alt: Photo['alt'], size: { widths: number[]; width: number; height: number } = { widths: [432, 864], width: 864, height: 1152 }): Photo => ({
  name,
  studio: true,
  ...size,
  alt,
});

const suit = (name: StudioName, en: string, ar: string) => studio(name, {
  en: `Illustration of a ${en} suit on a mannequin in the studio, with shelves of cloth and shoes on both sides`,
  ar: `تصوّر فنّي لبدلة ${ar} على مانيكان داخل الاستوديو، وعلى جانبيها رفوف أقمشة وأحذية`,
});

/** The generated studio set. Illustrations, not photographs of VH Uomo stock; see provenance.ts. */
export const studioPhotos: Record<StudioName, Photo> = {
  burgundy: suit('burgundy', 'burgundy three-piece', 'ثلاث قطع بلون العنابي'),
  camel: suit('camel', 'camel three-piece', 'ثلاث قطع بلون الجملي'),
  check: suit('check', 'charcoal checked three-piece', 'ثلاث قطع رمادية مقلّمة'),
  dove: suit('dove', 'dove-grey three-piece', 'ثلاث قطع بلون الحمامي'),
  emerald: suit('emerald', 'emerald-green three-piece', 'ثلاث قطع بلون الزمرّدي'),
  ivory: suit('ivory', 'ivory dinner jacket', 'سهرة بجاكيت عاجي'),
  midnight: suit('midnight', 'midnight-blue tuxedo', 'سموكن كحلي ليلي'),
  olive: suit('olive', 'olive three-piece', 'ثلاث قطع بلون الزيتي'),
  plum: suit('plum', 'plum three-piece', 'ثلاث قطع بلون البرقوقي'),
  royal: suit('royal', 'royal-blue three-piece', 'ثلاث قطع بلون الأزرق الملكي'),
  rust: suit('rust', 'rust three-piece', 'ثلاث قطع بلون الصدأ'),
  velvet: suit('velvet', 'black velvet tuxedo', 'سموكن مخمل أسود'),
  'detail-pocket': studio('detail-pocket', { en: 'Close crop of a tailored jacket with a folded pocket square', ar: 'لقطة قريبة لجاكيت مفصّل مع منديل جيب مطوي' }),
  'detail-shoes': studio('detail-shoes', { en: 'Leather shoes on a walnut shelf in the studio', ar: 'أحذية جلد على رف من خشب الجوز في الاستوديو' }),
  'room-left': studio('room-left', { en: 'Racks of suits and shelves of cloth in the studio', ar: 'رفوف بدل وأقمشة داخل الاستوديو' }, { widths: [600, 1200], width: 1200, height: 800 }),
  'room-right': studio('room-right', { en: 'Suits on display beside shelves of ties and shoes', ar: 'بدل معروضة بجوار رفوف كرافتات وأحذية' }, { widths: [600, 1200], width: 1200, height: 800 }),
  room: studio('room', { en: 'The studio with racks of suits', ar: 'الاستوديو برفوف البدل' }, { widths: [960, 1344], width: 1344, height: 756 }),
};

const productPhotos: Record<string, StudioName> = {
  'ashraf-two-piece-suit': 'royal',
  'cairo-charcoal-flannel-suit': 'check',
  'barathea-evening-suit': 'midnight',
  'chalk-stripe-boardroom-suit': 'dove',
  'camel-cashmere-overcoat': 'camel',
  'ivory-linen-shirt': 'ivory',
  'olive-cotton-twill-chino': 'olive',
  'midnight-silk-dinner-jacket': 'velvet',
  'made-to-measure-two-piece': 'burgundy',
  'made-to-measure-three-piece': 'plum',
  'occasion-waistcoat': 'emerald',
  'merino-roll-neck': 'rust',
  'calf-leather-belt': 'detail-shoes',
  'silk-pocket-square': 'detail-pocket',
};

const collectionPhotos: Record<string, StudioName> = {
  'formal-suits': 'royal',
  tailoring: 'burgundy',
  'smart-casual': 'camel',
  evening: 'velvet',
  casual: 'olive',
  'occasion-wear': 'emerald',
  lifestyle: 'rust',
};

export function productPhoto(slug: string): Photo {
  return studioPhotos[productPhotos[slug] ?? 'room'];
}

export function collectionPhoto(slug: string): Photo {
  return studioPhotos[collectionPhotos[slug] ?? 'room'];
}

const studioFile = (photo: Photo, width: number) => `/studio/${photo.name}${width === 864 ? '' : `-${width}`}.webp`;

export function photoSrcSet(photo: Photo): string {
  if (photo.studio) return photo.widths.map((width) => `${studioFile(photo, width)} ${width}w`).join(', ');
  return photo.widths.map((width) => `/images/${photo.name}-${width}.webp ${width}w`).join(', ');
}

export function photoSrc(photo: Photo): string {
  if (photo.studio) return studioFile(photo, photo.widths[0]!);
  return `/images/${photo.name}-${photo.widths[0]}.webp`;
}
