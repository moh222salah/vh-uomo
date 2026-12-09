import type { Locale } from './types';

export const LOCALE_COOKIE = 'vh_locale';
export const LOCALES: Locale[] = ['en', 'ar'];

type Entry = { en: string; ar: string };

const STRINGS: Record<string, Entry> = {
  brand: { en: 'VH Uomo', ar: 'VH أومو' },
  'brand.tagline': { en: 'Maison de tailleur · Cairo', ar: 'بيت الخياطة · القاهرة' },
  'nav.collections': { en: 'Collections', ar: 'المجموعات' },
  'nav.atelier': { en: 'Atelier', ar: 'الأتيليه' },
  'nav.prive': { en: 'VH Prive', ar: 'VH بريفيه' },
  'nav.account': { en: 'Account', ar: 'حسابي' },
  'nav.cart': { en: 'Cart', ar: 'السلة' },
  'nav.admin': { en: 'Admin', ar: 'الإدارة' },
  'nav.menu': { en: 'Menu', ar: 'القائمة' },
  'home.hero.eyebrow': { en: 'Maison Prive · Winter 2026', ar: 'ميزون بريفيه · شتاء ٢٠٢٦' },
  'home.hero.title': { en: 'Style is not what you wear. It is how you arrive.', ar: 'الأناقة ليست ما ترتديه. الأناقة هي كيف تحضر.' },
  'home.hero.body': {
    en: 'Cut in Cairo, finished by hand. Ready-to-wear and made-to-measure tailoring for men who are measured by more than a size.',
    ar: 'يُقص في القاهرة ويُنهى باليد. أزياء جاهزة وتفصيل على المقاس لرجال لا يقيسهم رقم.',
  },
  'home.hero.cta': { en: 'View the collections', ar: 'شاهد المجموعات' },
  'home.hero.secondary': { en: 'Book a fitting', ar: 'احجز قياس' },
  'home.collections.title': { en: 'The collections', ar: 'المجموعات' },
  'home.edit.title': { en: 'The winter edit', ar: 'مختارات الشتاء' },
  'home.atelier.title': { en: 'L Atelier', ar: 'الأتيليه' },
  'home.atelier.body': {
    en: 'Three fittings, one garment. Our tailors take 28 measurements, cut a paper pattern and keep it on file so every later commission fits the first.',
    ar: 'ثلاث قياسات لقطعة واحدة. يأخذ خبراؤنا ٢٨ قياسًا، ويقصون باترونًا ورقيًا ويحفظونه، فتُقاس كل قطعة تالية على نفس الدقة.',
  },
  'home.prive.title': { en: 'VH Prive', ar: 'VH بريفيه' },
  'home.prive.body': {
    en: 'Membership by invitation. Early access to every drop, private fittings, and a discount that grows with the wardrobe.',
    ar: 'العضوية بالدعوة. أولوية في كل مجموعة، وقياسات خاصة، وخصم يكبر مع خزانتك.',
  },
  'home.prive.cta': { en: 'Request membership', ar: 'اطلب العضوية' },
  'collections.title': { en: 'Collections', ar: 'المجموعات' },
  'collections.empty': { en: 'No pieces in this collection yet.', ar: 'لا توجد قطع في هذه المجموعة بعد.' },
  'product.add': { en: 'Add to cart', ar: 'أضف إلى السلة' },
  'product.soldOut': { en: 'Sold out', ar: 'نفدت الكمية' },
  'product.size': { en: 'Size', ar: 'المقاس' },
  'product.colour': { en: 'Colour', ar: 'اللون' },
  'product.fabric': { en: 'Fabric', ar: 'القماش' },
  'product.composition': { en: 'Composition', ar: 'التركيب' },
  'product.weight': { en: 'Weight', ar: 'الوزن' },
  'product.season': { en: 'Season', ar: 'الموسم' },
  'product.mtm': { en: 'Made to measure', ar: 'تفصيل على المقاس' },
  'product.stock': { en: 'in stock', ar: 'متوفر' },
  'product.lowStock': { en: 'Only a few left', ar: 'بقيت قطع قليلة' },
  'cart.title': { en: 'Your cart', ar: 'سلتك' },
  'cart.empty': { en: 'Your cart is empty.', ar: 'سلتك فارغة.' },
  'cart.subtotal': { en: 'Subtotal', ar: 'الإجمالي الفرعي' },
  'cart.discount': { en: 'Prive discount', ar: 'خصم بريفيه' },
  'cart.shipping': { en: 'Delivery', ar: 'التوصيل' },
  'cart.cod': { en: 'Cash on delivery fee', ar: 'رسوم الدفع عند الاستلام' },
  'cart.vat': { en: 'VAT included (14%)', ar: 'ضريبة القيمة المضافة (١٤٪)' },
  'cart.total': { en: 'Total', ar: 'الإجمالي' },
  'cart.checkout': { en: 'Checkout', ar: 'إتمام الطلب' },
  'cart.remove': { en: 'Remove', ar: 'إزالة' },
  'cart.update': { en: 'Update', ar: 'تحديث' },
  'checkout.title': { en: 'Checkout', ar: 'إتمام الطلب' },
  'checkout.delivery': { en: 'Delivery details', ar: 'بيانات التوصيل' },
  'checkout.payment': { en: 'Payment', ar: 'الدفع' },
  'checkout.cod': { en: 'Cash on delivery', ar: 'الدفع عند الاستلام' },
  'checkout.bank': { en: 'Bank transfer', ar: 'تحويل بنكي' },
  'checkout.atelier': { en: 'Pay and collect at the atelier', ar: 'الدفع والاستلام من الأتيليه' },
  'checkout.place': { en: 'Place the order', ar: 'تأكيد الطلب' },
  'checkout.success.title': { en: 'Order confirmed', ar: 'تم تأكيد الطلب' },
  'checkout.success.body': { en: 'We have your order and the atelier will confirm it within one working day.', ar: 'استلمنا طلبك وسيؤكده الأتيليه خلال يوم عمل.' },
  'atelier.title': { en: 'Book the atelier', ar: 'احجز الأتيليه' },
  'atelier.body': {
    en: 'Fittings run Sunday to Thursday, 11:00 to 20:00, at 12 Abdel Khalek Tharwat, Downtown Cairo. Each slot takes two clients.',
    ar: 'القياسات من الأحد إلى الخميس، ١١:٠٠ إلى ٢٠:٠٠، في ١٢ عبد الخالق ثروت، وسط البلد. كل موعد يستقبل عميلين.',
  },
  'atelier.kind': { en: 'Appointment type', ar: 'نوع الموعد' },
  'atelier.fitting': { en: 'Fitting', ar: 'قياس' },
  'atelier.consultation': { en: 'Consultation', ar: 'استشارة' },
  'atelier.date': { en: 'Date', ar: 'التاريخ' },
  'atelier.slot': { en: 'Time', ar: 'الوقت' },
  'atelier.book': { en: 'Request appointment', ar: 'اطلب الموعد' },
  'atelier.booked': { en: 'Appointment requested. The atelier will confirm by phone.', ar: 'تم طلب الموعد وسيؤكده الأتيليه هاتفيًا.' },
  'atelier.closed': { en: 'The atelier is closed on Fridays.', ar: 'الأتيليه مغلق أيام الجمعة.' },
  'prive.title': { en: 'VH Prive', ar: 'VH بريفيه' },
  'prive.request': { en: 'Request an invitation', ar: 'اطلب دعوة' },
  'prive.sent': { en: 'Request received. Membership is reviewed by the maison.', ar: 'وصل طلبك. تُراجع العضوية داخل الميزون.' },
  'prive.tier.silver': { en: 'Silver · 3%', ar: 'فضي · ٣٪' },
  'prive.tier.gold': { en: 'Gold · 7%', ar: 'ذهبي · ٧٪' },
  'prive.tier.noir': { en: 'Noir · 12%', ar: 'نوار · ١٢٪' },
  'account.title': { en: 'Your account', ar: 'حسابك' },
  'account.orders': { en: 'Orders', ar: 'الطلبات' },
  'account.noOrders': { en: 'No orders yet.', ar: 'لا توجد طلبات بعد.' },
  'account.login': { en: 'Sign in', ar: 'تسجيل الدخول' },
  'account.register': { en: 'Create an account', ar: 'إنشاء حساب' },
  'account.logout': { en: 'Sign out', ar: 'تسجيل الخروج' },
  'account.member': { en: 'Member since', ar: 'عضو منذ' },
  'admin.title': { en: 'Maison administration', ar: 'إدارة الميزون' },
  'admin.dashboard': { en: 'Dashboard', ar: 'لوحة القيادة' },
  'admin.products': { en: 'Products', ar: 'المنتجات' },
  'admin.orders': { en: 'Orders', ar: 'الطلبات' },
  'admin.appointments': { en: 'Appointments', ar: 'المواعيد' },
  'admin.audit': { en: 'Audit log', ar: 'سجل التدقيق' },
  'admin.export': { en: 'Export orders CSV', ar: 'تصدير الطلبات CSV' },
  'admin.password': { en: 'Password', ar: 'كلمة المرور' },
  'common.save': { en: 'Save', ar: 'حفظ' },
  'common.cancel': { en: 'Cancel', ar: 'إلغاء' },
  'common.name': { en: 'Full name', ar: 'الاسم بالكامل' },
  'common.email': { en: 'Email', ar: 'البريد الإلكتروني' },
  'common.phone': { en: 'Mobile', ar: 'الموبايل' },
  'common.password': { en: 'Password', ar: 'كلمة المرور' },
  'common.city': { en: 'City / district', ar: 'المدينة / الحي' },
  'common.governorate': { en: 'Governorate', ar: 'المحافظة' },
  'common.address': { en: 'Street address', ar: 'العنوان' },
  'common.address2': { en: 'Building, floor, apartment', ar: 'المبنى والدور والشقة' },
  'common.notes': { en: 'Notes for the atelier', ar: 'ملاحظات للأتيليه' },
  'common.required': { en: 'This field is required.', ar: 'هذا الحقل مطلوب.' },
  'common.language': { en: 'العربية', ar: 'English' },
  'footer.rights': { en: 'All rights reserved.', ar: 'جميع الحقوق محفوظة.' },
  'footer.services': { en: 'Client services', ar: 'خدمة العملاء' },
  'footer.track': { en: 'Track your order', ar: 'تتبع طلبك' },
  'footer.size': { en: 'Size guide', ar: 'دليل المقاسات' },
  'footer.newsletter': { en: 'La Lettre', ar: 'الرسالة' },
  'footer.newsletter.body': { en: 'One letter a month: fabrics, fittings and new arrivals.', ar: 'رسالة واحدة شهريًا: أقمشة وقياسات ووصلات جديدة.' },
};

export function t(locale: Locale, key: string): string {
  const entry = STRINGS[key];
  if (!entry) return key;
  return locale === 'ar' ? entry.ar : entry.en;
}

export function dir(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

/** Picks the localised field off a row that carries `_en` / `_ar` columns. */
export function pick<T extends Record<string, unknown>>(row: T, base: string, locale: Locale): string {
  const key = `${base}_${locale}`;
  const value = row[key];
  return typeof value === 'string' ? value : String(row[`${base}_en`] ?? '');
}
