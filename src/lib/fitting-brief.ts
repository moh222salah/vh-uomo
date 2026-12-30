import type { Locale } from './types';

type Label = { en: string; ar: string };
export type Option = { value: string; label: Label; hex?: string };

export const GARMENTS: Option[] = [
  { value: 'two_piece', label: { en: 'Two-piece suit', ar: 'بدلة قطعتين' } },
  { value: 'three_piece', label: { en: 'Three-piece suit', ar: 'بدلة ثلاث قطع' } },
  { value: 'tuxedo', label: { en: 'Tuxedo', ar: 'تكسيدو' } },
  { value: 'blazer', label: { en: 'Blazer or jacket', ar: 'جاكيت' } },
  { value: 'trousers', label: { en: 'Trousers', ar: 'بنطلون' } },
  { value: 'shirt', label: { en: 'Shirt', ar: 'قميص' } },
  { value: 'overcoat', label: { en: 'Overcoat', ar: 'معطف' } },
  { value: 'other', label: { en: 'Something else', ar: 'قطعة أخرى' } },
];

export const MAKES: Option[] = [
  { value: 'made_to_measure', label: { en: 'Made to measure', ar: 'تفصيل على المقاس' } },
  { value: 'ready_to_wear', label: { en: 'Ready to wear, fitted or altered', ar: 'جاهز مع ضبط المقاس' } },
  { value: 'advice', label: { en: 'I would like advice', ar: 'أريد المشورة' } },
];

export const OCCASIONS: Option[] = [
  { value: 'business', label: { en: 'Business', ar: 'عمل' } },
  { value: 'groom', label: { en: 'My wedding', ar: 'زفافي' } },
  { value: 'guest', label: { en: 'Wedding guest', ar: 'حضور زفاف' } },
  { value: 'evening', label: { en: 'Evening', ar: 'سهرة' } },
  { value: 'everyday', label: { en: 'Everyday', ar: 'يومي' } },
  { value: 'other', label: { en: 'Other', ar: 'أخرى' } },
];

/** Colour families a client can name; the cloth itself is settled with the cutter. */
export const COLOURS: Option[] = [
  { value: 'navy', label: { en: 'Navy', ar: 'كحلي' }, hex: '#1f2a44' },
  { value: 'charcoal', label: { en: 'Charcoal', ar: 'فحمي' }, hex: '#3a3b3e' },
  { value: 'black', label: { en: 'Black', ar: 'أسود' }, hex: '#101010' },
  { value: 'grey', label: { en: 'Grey', ar: 'رمادي' }, hex: '#8b8d90' },
  { value: 'brown', label: { en: 'Brown', ar: 'بني' }, hex: '#5a3d2b' },
  { value: 'burgundy', label: { en: 'Burgundy', ar: 'برقوقي' }, hex: '#5a1f2e' },
  { value: 'beige', label: { en: 'Camel or beige', ar: 'جملي أو بيج' }, hex: '#b99b72' },
  { value: 'green', label: { en: 'Green', ar: 'أخضر' }, hex: '#2f4a3a' },
  { value: 'ivory', label: { en: 'Ivory', ar: 'عاجي' }, hex: '#e8e0cf' },
  { value: 'other', label: { en: 'Other', ar: 'لون آخر' } },
];

export const PATTERNS: Option[] = [
  { value: 'plain', label: { en: 'Plain', ar: 'سادة' } },
  { value: 'stripe', label: { en: 'Stripe', ar: 'مقلّم' } },
  { value: 'check', label: { en: 'Check', ar: 'كاروهات' } },
  { value: 'texture', label: { en: 'Woven texture', ar: 'نسيج بارز' } },
];

export const FITS: Option[] = [
  { value: 'slim', label: { en: 'Slim', ar: 'ضيّق' } },
  { value: 'tailored', label: { en: 'Tailored', ar: 'مفصّل' } },
  { value: 'classic', label: { en: 'Classic', ar: 'كلاسيكي' } },
];

/** European tailoring sizes, matching the sizes the shop stocks. */
export const SIZES: Option[] = [
  ...[44, 46, 48, 50, 52, 54, 56, 58, 60].map((n) => ({ value: String(n), label: { en: String(n), ar: String(n) } })),
  { value: 'unsure', label: { en: 'Not sure', ar: 'غير متأكد' } },
];

export const BREASTING: Option[] = [
  { value: 'single_1', label: { en: 'Single-breasted, one button', ar: 'صف واحد، زر واحد' } },
  { value: 'single_2', label: { en: 'Single-breasted, two buttons', ar: 'صف واحد، زرّان' } },
  { value: 'double', label: { en: 'Double-breasted', ar: 'صفّان' } },
];
export const LAPELS: Option[] = [
  { value: 'notch', label: { en: 'Notch', ar: 'عادي' } },
  { value: 'peak', label: { en: 'Peak', ar: 'مدبّب' } },
  { value: 'shawl', label: { en: 'Shawl', ar: 'شال' } },
];
export const VENTS: Option[] = [
  { value: 'none', label: { en: 'No vent', ar: 'بدون فتحة' } },
  { value: 'single', label: { en: 'Centre vent', ar: 'فتحة خلفية' } },
  { value: 'double', label: { en: 'Side vents', ar: 'فتحتان جانبيتان' } },
];
export const TROUSERS: Option[] = [
  { value: 'flat', label: { en: 'Flat front', ar: 'بدون ثنيات' } },
  { value: 'pleated', label: { en: 'Pleated', ar: 'بثنيات' } },
];
export const HEMS: Option[] = [
  { value: 'plain', label: { en: 'Plain hem', ar: 'ذيل عادي' } },
  { value: 'cuffed', label: { en: 'Turn-up', ar: 'ذيل مثني' } },
];

export const JACKET_GARMENTS = ['two_piece', 'three_piece', 'tuxedo', 'blazer', 'overcoat'];
export const TROUSER_GARMENTS = ['two_piece', 'three_piece', 'tuxedo', 'trousers'];

export interface FittingBrief {
  garment?: string;
  make?: string;
  occasion?: string;
  needed_by?: string;
  fabric?: string;
  colour?: string;
  pattern?: string;
  size?: string;
  height_cm?: number;
  weight_kg?: number;
  fit?: string;
  breasting?: string;
  lapel?: string;
  vents?: string;
  trousers?: string;
  hem?: string;
  monogram?: string;
  product?: string;
}

const ENUMS: Record<string, Option[]> = {
  garment: GARMENTS, make: MAKES, occasion: OCCASIONS, colour: COLOURS, pattern: PATTERNS, size: SIZES, fit: FITS,
  breasting: BREASTING, lapel: LAPELS, vents: VENTS, trousers: TROUSERS, hem: HEMS,
};

const say = (locale: Locale, label: Label) => label[locale];
const find = (list: Option[], value: string | undefined) => list.find((o) => o.value === value);

/**
 * Reads the brief from the booking form. Unknown values are rejected rather than stored, so the
 * atelier only ever sees choices the form offered. Every field is optional.
 */
export function parseBrief(
  form: FormData,
  fabricSlugs: string[],
  productSlugs: string[],
  todayIso: string,
): { brief: FittingBrief | null; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const brief: FittingBrief = {};
  const text = (key: string) => String(form.get(key) ?? '').trim();

  for (const [key, list] of Object.entries(ENUMS)) {
    const value = text(key);
    if (!value) continue;
    if (!find(list, value)) errors[key] = 'Choose one of the listed options.';
    else (brief as Record<string, string>)[key] = value;
  }

  const fabric = text('fabric');
  if (fabric) {
    if (!fabricSlugs.includes(fabric)) errors.fabric = 'Choose one of the listed cloths.';
    else brief.fabric = fabric;
  }
  const product = text('product');
  if (product && productSlugs.includes(product)) brief.product = product;

  const neededBy = text('needed_by');
  if (neededBy) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(neededBy) || Number.isNaN(Date.parse(neededBy))) errors.needed_by = 'Enter a valid date.';
    else if (neededBy < todayIso) errors.needed_by = 'Choose a date that has not passed.';
    else brief.needed_by = neededBy;
  }

  for (const [key, min, max] of [['height_cm', 140, 220], ['weight_kg', 40, 200]] as const) {
    const raw = text(key);
    if (!raw) continue;
    const value = Number(raw);
    if (!Number.isInteger(value) || value < min || value > max) errors[key] = `Enter a whole number from ${min} to ${max}.`;
    else brief[key] = value;
  }

  const monogram = text('monogram');
  if (monogram) {
    if (monogram.length > 24) errors.monogram = 'Keep the monogram to 24 characters.';
    else brief.monogram = monogram;
  }

  return { brief: Object.keys(brief).length ? brief : null, errors };
}

export function readBrief(raw: string | null | undefined): FittingBrief | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as unknown;
    return value && typeof value === 'object' ? (value as FittingBrief) : null;
  } catch {
    return null;
  }
}

/** Short, ordered lines describing a brief, for the atelier's list and the client's account. */
export function briefLines(brief: FittingBrief | null, locale: Locale, fabricNames: Record<string, string> = {}): string[] {
  if (!brief) return [];
  const ar = locale === 'ar';
  const pick = (list: Option[], value?: string) => (value ? say(locale, find(list, value)?.label ?? { en: value, ar: value }) : null);
  const lines: (string | null)[] = [
    [pick(GARMENTS, brief.garment), pick(MAKES, brief.make)].filter(Boolean).join(' · ') || null,
    pick(OCCASIONS, brief.occasion) ? `${ar ? 'المناسبة' : 'Occasion'}: ${pick(OCCASIONS, brief.occasion)}${brief.needed_by ? ` · ${ar ? 'قبل' : 'by'} ${brief.needed_by}` : ''}` : brief.needed_by ? `${ar ? 'مطلوبة قبل' : 'Needed by'} ${brief.needed_by}` : null,
    [brief.fabric ? fabricNames[brief.fabric] ?? brief.fabric : null, pick(COLOURS, brief.colour), pick(PATTERNS, brief.pattern)].filter(Boolean).join(' · ') || null,
    [brief.size ? `${ar ? 'المقاس' : 'Size'} ${brief.size === 'unsure' ? pick(SIZES, 'unsure') : brief.size}` : null, brief.height_cm ? `${brief.height_cm} cm` : null, brief.weight_kg ? `${brief.weight_kg} kg` : null, pick(FITS, brief.fit)].filter(Boolean).join(' · ') || null,
    [pick(BREASTING, brief.breasting), pick(LAPELS, brief.lapel) ? `${pick(LAPELS, brief.lapel)} ${ar ? 'ياقة' : 'lapel'}` : null, pick(VENTS, brief.vents), pick(TROUSERS, brief.trousers), pick(HEMS, brief.hem)].filter(Boolean).join(' · ') || null,
    brief.monogram ? `${ar ? 'حروف' : 'Monogram'}: ${brief.monogram}` : null,
    brief.product ? `${ar ? 'القطعة المرجعية' : 'Reference piece'}: ${brief.product}` : null,
  ];
  return lines.filter((line): line is string => Boolean(line));
}
