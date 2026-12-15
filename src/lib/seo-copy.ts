/**
 * The words a search engine and a social preview show for each page.
 *
 * These are kept apart from the interface strings because they are read out of
 * context: no address, no opening hours, no founding year, no number that the
 * maison has not supplied. Anything the house must confirm lives in
 * CONTENT_NEEDS.md, not here.
 */
import type { Locale } from './types';

export interface PageCopy {
  title: string;
  description: string;
}

/** The pages whose search and social copy the owner can edit, with the key stem each one uses. */
export const SEO_PAGES: [string, string][] = [['/', 'home'], ['/collections', 'collections'], ['/atelier', 'atelier'], ['/prive', 'prive']];

export const SEO_COPY: Record<string, Record<Locale, PageCopy>> = {
  '/': {
    ar: {
      title: 'VH Uomo · بيت خياطة للرجال في القاهرة',
      description:
        'بيت خياطة للرجال في القاهرة: أزياء جاهزة، وتفصيل على المقاس بباترون يُحفظ في ملفك، ومواعيد قياس في الأتيليه، وعضوية VH بريفيه بالدعوة.',
    },
    en: {
      title: 'VH Uomo · A Cairo maison for menswear',
      description:
        'A Cairo menswear maison: ready-to-wear tailoring, made-to-measure commissions with the pattern kept on file, atelier fittings and the VH Prive membership.',
    },
  },
  '/collections': {
    ar: {
      title: 'المجموعات',
      description:
        'كل مجموعات VH أومو: بدل رسمية وسهرة، وتفصيل على المقاس، وإكسسوارات — مع سعر كل قطعة وحالتها ظاهرين قبل الطلب.',
    },
    en: {
      title: 'Collections',
      description:
        'Every VH Uomo collection: formal and evening tailoring, made-to-measure commissions and accessories, with each piece’s price and status shown before you order.',
    },
  },
  '/atelier': {
    ar: {
      title: 'الأتيليه · احجز قياس',
      description:
        'احجز موعد قياس أو استشارة في أتيليه VH أومو بالقاهرة. المواعيد المعروضة تأتي من تقويم الأتيليه نفسه، ويؤكدها الفريق هاتفيًا.',
    },
    en: {
      title: 'The atelier · Book a fitting',
      description:
        'Book a fitting or a consultation at the VH Uomo atelier in Cairo. The times shown come from the atelier’s own calendar, and the team confirms by phone.',
    },
  },
  '/prive': {
    ar: {
      title: 'VH بريفيه · العضوية',
      description:
        'عضوية VH بريفيه بالدعوة: قياسات خاصة، وأولوية في كل مجموعة، وخصم على الأزياء الجاهزة يزيد مع كل مستوى.',
    },
    en: {
      title: 'VH Prive · Membership',
      description:
        'VH Prive membership by invitation: private fittings, early access to every collection, and a growing discount on ready-to-wear.',
    },
  },
  '/returns': {
    ar: {
      title: 'الإرجاع والاستبدال',
      description:
        'كيف ترجع أو تستبدل قطعة من VH أومو: المدة والشروط، وتسجيل الطلب، وما يفعله الموقع وما يفعله الفريق، والأساس القانوني لكل مدة.',
    },
    en: {
      title: 'Returns and exchanges',
      description:
        'How to return or exchange a VH Uomo piece: the windows, the conditions, how to file a request, what the site does and what the team does, and the legal basis.',
    },
  },
  '/provenance': {
    ar: {
      title: 'ما هو حقيقي في هذا المتجر',
      description: 'ما يعمل فعليًا في هذا المتجر، وما هو بيانات عرض، ومصدر كل صورة وترخيصها — قبل أن تطلب أي شيء.',
    },
    en: {
      title: 'What is real in this shop',
      description:
        'What actually works in this shop, what is demonstration data, and the source and licence of every photograph, before you order anything.',
    },
  },
  '/cart': {
    ar: { title: 'السلة', description: 'القطع التي اخترتها في سلة VH أومو.' },
    en: { title: 'Your cart', description: 'The pieces you have chosen at VH Uomo.' },
  },
  '/checkout': {
    ar: { title: 'إتمام الطلب', description: 'إتمام الطلب في VH أومو: بيانات التوصيل وطريقة الدفع.' },
    en: { title: 'Checkout', description: 'Checkout at VH Uomo: delivery details and payment method.' },
  },
  '/account': {
    ar: { title: 'حسابك', description: 'حسابك في VH أومو: طلباتك ومواعيدك.' },
    en: { title: 'Your account', description: 'Your VH Uomo account: orders and appointments.' },
  },
};

export function seoCopy(internal: string, locale: Locale): PageCopy {
  const entry = SEO_COPY[internal];
  if (entry) return entry[locale];
  return locale === 'ar'
    ? { title: 'VH Uomo', description: 'بيت خياطة للرجال في القاهرة.' }
    : { title: 'VH Uomo', description: 'A Cairo maison for menswear.' };
}
