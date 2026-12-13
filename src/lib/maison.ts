/**
 * Art-directed renders of the maison.
 *
 * These are generated illustrations of the atmosphere VH Uomo is built around: a calm
 * hall, warm light, one garment at the centre. They are NOT photographs of a real
 * premises, and the interface says so wherever they appear (see the `illustrative`
 * label in strings.ts). ASSETS.md records them as generated imagery.
 *
 * They live outside `photos` in imagery.ts on purpose: that table is the licensed stock
 * catalogue with a provenance row and a social preview for every entry, and these have
 * neither.
 */

import type { Locale } from './types';

export type MaisonName =
  | 'maison-rotunda'
  | 'maison-dome'
  | 'maison-skyline'
  | 'maison-hall'
  | 'maison-glow'
  | 'maison-showroom';

export type MaisonImage = {
  name: MaisonName;
  /** Widths of the WebP files in /public/maison, largest first. */
  widths: [1344, 960, 560];
  width: 1344;
  height: 756;
  alt: Record<Locale, string>;
  caption: Record<Locale, string>;
};

const make = (name: MaisonName, alt: Record<Locale, string>, caption: Record<Locale, string>): MaisonImage => ({
  name,
  widths: [1344, 960, 560],
  width: 1344,
  height: 756,
  alt,
  caption,
});

export const maison: Record<MaisonName, MaisonImage> = {
  'maison-rotunda': make(
    'maison-rotunda',
    {
      en: 'Illustration of a domed hall with a tuxedo on a marble plinth at its centre and galleries of tailoring on both sides',
      ar: 'تصوّر فنّي لقاعة بقبّة زجاجية، في وسطها سموكن على منصّة رخامية وحولها أروقة من الخياطة',
    },
    { en: 'The hall', ar: 'القاعة' },
  ),
  'maison-dome': make(
    'maison-dome',
    {
      en: 'Illustration of a domed boutique with a lounge, a fireplace and a tuxedo with a waistcoat on a stepped marble plinth',
      ar: 'تصوّر فنّي لبوتيك بقبّة زجاجية وصالة جلوس ومدفأة، وسموكن بصدرية على منصّة رخامية مدرّجة',
    },
    { en: 'The dome', ar: 'القبّة' },
  ),
  'maison-skyline': make(
    'maison-skyline',
    {
      en: 'Illustration of a tailoring salon with floor-to-ceiling windows over a city at night and a tuxedo lit at the centre',
      ar: 'تصوّر فنّي لصالون خياطة بنوافذ من الأرض للسقف تطلّ على مدينة ليلًا، وسموكن مضاء في المنتصف',
    },
    { en: 'The salon at night', ar: 'الصالون ليلًا' },
  ),
  'maison-hall': make(
    'maison-hall',
    {
      en: 'Illustration of a timber-coffered hall with skylights, glass cabinets of suits and a tuxedo at the centre',
      ar: 'تصوّر فنّي لقاعة بسقف خشبي مقسّم ونوافذ علوية وواجهات زجاجية للبدل، وسموكن في المنتصف',
    },
    { en: 'The long hall', ar: 'القاعة الطويلة' },
  ),
  'maison-glow': make(
    'maison-glow',
    {
      en: 'Illustration of a dark showroom with walnut shelving, a glass fitting room and a tuxedo on a lit round plinth',
      ar: 'تصوّر فنّي لصالة عرض داكنة برفوف من خشب الجوز وغرفة قياس زجاجية، وسموكن على منصّة دائرية مضاءة',
    },
    { en: 'The private showroom', ar: 'صالة العرض الخاصة' },
  ),
  'maison-showroom': make(
    'maison-showroom',
    {
      en: 'Illustration of a dark showroom with folded cloth on lit shelves and a tuxedo on a round plinth',
      ar: 'تصوّر فنّي لصالة عرض داكنة بأقمشة مطويّة على رفوف مضاءة، وسموكن على منصّة دائرية',
    },
    { en: 'The cloth wall', ar: 'جدار الأقمشة' },
  ),
};

export function maisonSrc(image: MaisonImage, width: MaisonImage['widths'][number] = image.widths[0]): string {
  return `/maison/${image.name}-${width}.webp`;
}

export function maisonSrcSet(image: MaisonImage): string {
  return image.widths.map((width) => `${maisonSrc(image, width)} ${width}w`).join(', ');
}
