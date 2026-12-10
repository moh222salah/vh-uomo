import type { Locale } from './types';
import type { ReturnKind, ReturnReason, ReturnStatus } from './returns';

export interface ReturnsCopy {
  eyebrow: string;
  title: string;
  lead: string;
  windowsTitle: string;
  windows: Array<{ period: string; title: string; body: string; basis: string }>;
  conditionsTitle: string;
  conditions: string[];
  shippingTitle: string;
  shippingBody: string;
  stepsTitle: string;
  steps: Array<{ title: string; body: string }>;
  orderStateTitle: string;
  orderStateBody: string;
  orderStateNote: string;
  automationTitle: string;
  automationIntro: string;
  automationColumns: { step: string; who: string };
  automationRows: Array<{ step: string; who: string; automatic: boolean }>;
  notAutomatedTitle: string;
  notAutomated: string[];
  formTitle: string;
  formIntro: string;
  form: {
    orderNumber: string;
    orderNumberHint: string;
    phone: string;
    phoneHint: string;
    kind: string;
    reason: string;
    items: string;
    itemsHint: string;
    note: string;
    noteHint: string;
    submit: string;
  };
  kinds: Record<ReturnKind, string>;
  reasons: Record<ReturnReason, string>;
  lookupTitle: string;
  lookupIntro: string;
  lookupSubmit: string;
  statuses: Record<ReturnStatus, { label: string; meaning: string }>;
  contactTitle: string;
  contactBody: string;
  contactCta: string;
  contactMissing: string;
  legalTitle: string;
  legalBody: string;
  legalLinks: Array<{ label: string; href: string }>;
  messages: {
    ok: string;
    okOutsideWindow: string;
    duplicate: string;
    orderNotFound: string;
    phoneMismatch: string;
    invalidOrder: string;
    invalidPhone: string;
    rateLimited: string;
    failed: string;
    noRequest: string;
    lookupStatus: string;
  };
}

export const RETURNS_COPY: Record<Locale, ReturnsCopy> = {
  ar: {
    eyebrow: 'خدمة العملاء',
    title: 'الإرجاع والاستبدال',
    lead:
      'ترجع القطعة أو تستبدلها خلال ١٤ يومًا من استلامها، دون أن تذكر سببًا. هذه الصفحة تشرح المدة والحالات، وكيف تسجّل الطلب، وما يحدث بعده بالضبط، ومن يقوم بكل خطوة: الموقع أم شخص من الفريق.',
    windowsTitle: 'المدة والحالات',
    windows: [
      {
        period: '١٤ يومًا',
        title: 'إرجاع أو استبدال بدون سبب',
        body: 'لأي قطعة جاهزة، من تاريخ استلامك لها، بلا حاجة لذكر سبب.',
        basis: 'قانون حماية المستهلك ١٨١ لسنة ٢٠١٨، المادة ١٧',
      },
      {
        period: '٣٠ يومًا',
        title: 'عيب أو قطعة مخالفة للوصف',
        body: 'إصلاح أو استبدال أو رد كامل للقيمة، بدون أي مصاريف عليك، من تاريخ الاستلام.',
        basis: 'المادة ٢١',
      },
      {
        period: 'استثناء',
        title: 'التفصيل على المقاس',
        body: 'القطعة المفصّلة على مقاسك لا تُرد ولا تُستبدل لأنها صُنعت بمواصفاتك، لكن أي عيب فيها يُصلح أو يُعاد تفصيله مجانًا.',
        basis: 'المادة ١٧ بند ٤',
      },
    ],
    conditionsTitle: 'شروط القطعة',
    conditions: [
      'القطعة بحالتها التي وصلت بها: بعلاماتها، غير ملبوسة، غير مغسولة، وفي كيسها إن كان لها كيس.',
      'رقم الطلب من رسالة التأكيد على واتساب، والهاتف الذي اشتريت به.',
      'لو كانت القطعة هدية، يكفي رقم الطلب واسم المشتري.',
    ],
    shippingTitle: 'مصاريف الإرجاع',
    shippingBody:
      'على الدار إذا كانت القطعة معيبة أو مختلفة عن طلبك. وعلى العميل في حالة تغيير الرأي. نذكرها لك صريحة قبل الاستلام حتى لا تفاجأ.',
    stepsTitle: 'كيف تسجّل الطلب',
    steps: [
      { title: 'املأ النموذج', body: 'برقم الطلب والهاتف الذي اشتريت به، وتأخذ رقمًا مرجعيًا فورًا.' },
      { title: 'نرد عليك على واتساب', body: 'شخص من الفريق يرد على نفس الرقم خلال يوم عمل واحد ويؤكد التفاصيل.' },
      { title: 'نستلم القطعة', body: 'نتفق معك على ميعاد لاستلامها من عنوانك، أو تسليمها في الأتيليه.' },
      { title: 'الفحص ثم الاستبدال أو رد القيمة', body: 'بعد وصول القطعة وفحصها نُكمل الاستبدال أو نرد القيمة بالطريقة التي تتفق عليها.' },
    ],
    orderStateTitle: 'ماذا يحدث لحالة طلبك',
    orderStateBody:
      'طلبك يبقى بحالته الحالية — عادةً «تم التسليم» — بعد إرسال طلب الإرجاع. الموقع لا يغيّر حالة الطلب ولا يزيد المخزون تلقائيًا؛ الفريق يحدّث الحالة بعد استلام القطعة وفحصها. تسجيل الطلب ليس موافقة عليه.',
    orderStateNote:
      'المدة تُحسب من تاريخ استلامك للقطعة. الموقع لا يعرف تاريخ الاستلام بالضبط لأن التوصيل يُنسَّق على واتساب، فيستخدم تاريخ الطلب تقديرًا، والفريق يتحقق من التاريخ الفعلي عند المراجعة. لو كان الاستلام متأخرًا عن تاريخ الطلب، اكتب ذلك في الملاحظات.',
    automationTitle: 'ما هو تلقائي وما يقوم به شخص',
    automationIntro: 'هذا الجدول هو الحد الفاصل بين الموقع والفريق، حتى تعرف ما تنتظره ومن تنتظره.',
    automationColumns: { step: 'الخطوة', who: 'من يقوم بها' },
    automationRows: [
      { step: 'تسجيل الطلب وحفظه برقم مرجعي', who: 'تلقائي، فور الإرسال', automatic: true },
      { step: 'الرد عليك على واتساب', who: 'شخص من الفريق، خلال يوم عمل واحد', automatic: false },
      { step: 'الموافقة على الإرجاع أو رفضه', who: 'شخص من الفريق', automatic: false },
      { step: 'ترتيب استلام القطعة', who: 'شخص من الفريق', automatic: false },
      { step: 'فحص القطعة', who: 'شخص من الفريق', automatic: false },
      {
        step: 'الاستبدال أو رد القيمة',
        who: 'شخص من الفريق — الدفع الإلكتروني غير مفعّل بعد، فيُرد نقدًا أو تحويلًا بنكيًا أو محفظة، بالاتفاق معك',
        automatic: false,
      },
      { step: 'تحديث حالة الطلب في النظام', who: 'شخص من الفريق', automatic: false },
    ],
    notAutomatedTitle: 'ما لا يفعله الموقع الآن',
    notAutomated: [
      'لا يوجد رد تلقائي للمبلغ.',
      'لا يمكن جدولة استلام القطعة من الموقع.',
      'لا يوجد تتبّع لحظي لطلب الإرجاع؛ النموذج أدناه يعرض الحالة المسجّلة فقط.',
    ],
    formTitle: 'سجّل طلب إرجاع أو استبدال',
    formIntro: 'كل ما تكتبه هنا يُحفظ كطلب للفريق. لا خصم ولا رد تلقائي في أي خطوة.',
    form: {
      orderNumber: 'رقم الطلب',
      orderNumberHint: 'كما وصل في رسالة التأكيد، مثال: VH-20261209-A1B2',
      phone: 'الهاتف الذي طلبت به',
      phoneHint: 'مثال: 01012345678',
      kind: 'نوع الطلب',
      reason: 'السبب',
      items: 'أي القطع؟',
      itemsHint: 'اسم القطعة أو المقاس، مثال: بدلة أشرف — مقاس ٥٠ كحلي',
      note: 'ملاحظات',
      noteHint: 'أي شيء يساعد الفريق: تاريخ الاستلام، عيب لاحظته، ميعاد يناسبك للاستلام',
      submit: 'أرسل الطلب',
    },
    kinds: { return: 'إرجاع', exchange: 'استبدال' },
    reasons: {
      size: 'المقاس غير مناسب',
      fit: 'القصة غير مناسبة',
      colour: 'اللون مختلف عن الصورة',
      quality: 'عيب في القطعة',
      'wrong-item': 'وصلتني قطعة مختلفة',
      'changed-mind': 'غيرت رأيي',
      other: 'سبب آخر',
    },
    lookupTitle: 'تابع طلب إرجاع سابق',
    lookupIntro: 'برقم الطلب والهاتف نفسه. يعرض الحالة المسجّلة، وليس أكثر.',
    lookupSubmit: 'اعرض الحالة',
    statuses: {
      requested: { label: 'قيد المراجعة', meaning: 'وصلنا الطلب. الفريق يراجعه ويرد عليك على واتساب خلال يوم عمل واحد.' },
      approved: { label: 'تمت الموافقة', meaning: 'الفريق وافق على الطلب، وننتظر استلام القطعة. اتفق على ميعاد الاستلام إن لم تكن اتفقت.' },
      rejected: { label: 'لم يُعتمد', meaning: 'راجع رسالة الفريق على واتساب لمعرفة السبب، ويمكنك الاعتراض بالرد على نفس الرسالة.' },
      collected: { label: 'وصلت القطعة', meaning: 'استلمنا القطعة، وهي في مرحلة الفحص.' },
      refunded: { label: 'أُكمل الاستبدال أو رد القيمة', meaning: 'تم تنفيذ الاستبدال أو رد القيمة بالطريقة المتفق عليها.' },
      closed: { label: 'مغلق', meaning: 'أُغلق الطلب. لو بقي شيء مفتوح، راسلنا على واتساب.' },
    },
    contactTitle: 'لو تحتاج شيئًا عاجلًا',
    contactBody: 'راسلنا على واتساب. الرسالة يقرأها شخص من الفريق، لا نظام.',
    contactCta: 'افتح واتساب',
    contactMissing: 'رقم واتساب الدار غير مُعدّ في هذا الإصدار، فاستخدم بريد الطلب أو زيارة الأتيليه.',
    legalTitle: 'الأساس القانوني',
    legalBody:
      'المدد أعلاه من قانون حماية المستهلك المصري رقم ١٨١ لسنة ٢٠١٨: المادة ١٧ (إرجاع أو استبدال خلال ١٤ يومًا من الاستلام بلا إبداء سبب)، والمادة ٢١ (٣٠ يومًا للسلع المعيبة)، والمادة ٤٠ (حق العدول في التعاقد عن بعد خلال ١٤ يومًا من الاستلام). هذه الصفحة تشرح ما نفعله، وليست استشارة قانونية؛ لو حالتك خاصة راسلنا قبل الإرسال.',
    legalLinks: [
      { label: 'جهاز حماية المستهلك المصري', href: 'https://cpa.gov.eg' },
      { label: 'نص القانون (ترجمة إنجليزية)', href: 'https://consortiolawfirm.com/egyptian-consumer-protection-law-181-2018-english-translation/' },
    ],
    messages: {
      ok: 'سُجّل طلبك. الفريق يرد عليك على واتساب خلال يوم عمل واحد.\nالرقم المرجعي: {ref}',
      okOutsideWindow:
        'سُجّل طلبك، لكن تاريخ الطلب أقدم من ١٤ يومًا. الفريق يراجع تاريخ الاستلام الفعلي ويرد عليك على واتساب.\nالرقم المرجعي: {ref}',
      duplicate: 'يوجد طلب إرجاع مفتوح لهذا الطلب.\nالرقم المرجعي: {ref}\nتابع حالته من نموذج المتابعة أدناه.',
      orderNotFound: 'لم نجد طلبًا بهذا الرقم. راجع رقم الطلب في رسالة التأكيد على واتساب، أو راسلنا.',
      phoneMismatch: 'الرقم لا يطابق الهاتف المسجّل على هذا الطلب. جرّب الرقم الذي اشتريت به، أو راسلنا على واتساب.',
      invalidOrder: 'اكتب رقم الطلب كما وصل في رسالة التأكيد، مثال: VH-20261209-A1B2',
      invalidPhone: 'اكتب رقم هاتف مصري صحيح، مثال: 01012345678',
      rateLimited: 'محاولات كثيرة من نفس الرقم. جرّب بعد قليل، أو راسلنا على واتساب.',
      failed: 'لم يُسجَّل الطلب. جرّب مرة أخرى، ولو تكرر الأمر راسلنا على واتساب.',
      noRequest: 'لا يوجد طلب إرجاع مسجَّل على هذا الطلب. لو أرسلته للتو، جرّب بعد دقيقة، أو راسلنا.',
      lookupStatus: 'الطلب {order} — {label}: {meaning} (آخر تحديث {date})',
    },
  },
  en: {
    eyebrow: 'Client care',
    title: 'Returns and exchanges',
    lead:
      'Return or exchange a piece within 14 days of receiving it, without giving a reason. This page sets out the windows, how to file a request, what happens next, and who does each step: the site or a person on the team.',
    windowsTitle: 'Windows and cases',
    windows: [
      {
        period: '14 days',
        title: 'Return or exchange, no reason needed',
        body: 'For any ready-to-wear piece, counted from the day you receive it.',
        basis: 'Consumer Protection Law 181/2018, Article 17',
      },
      {
        period: '30 days',
        title: 'A defect or a piece that does not match',
        body: 'Repair, exchange or a full refund at no cost to you, counted from receipt.',
        basis: 'Article 21',
      },
      {
        period: 'Exclusion',
        title: 'Made to measure',
        body: 'A piece cut to your measurements cannot be returned or exchanged, because it was made to your specification. Any defect in it is repaired or re-cut free of charge.',
        basis: 'Article 17(4)',
      },
    ],
    conditionsTitle: 'Condition of the piece',
    conditions: [
      'The piece in the condition it arrived: tags on, unworn, unwashed, in its bag if it had one.',
      'The order number from the WhatsApp confirmation, and the phone you ordered with.',
      'If the piece was a gift, the order number and the buyer’s name are enough.',
    ],
    shippingTitle: 'Return shipping',
    shippingBody:
      'The maison pays when the piece is defective or not what you ordered. The client pays for a change of mind. We tell you which one applies before the piece is collected.',
    stepsTitle: 'How to file a request',
    steps: [
      { title: 'Fill in the form', body: 'Order number and the phone you ordered with. You get a reference number immediately.' },
      { title: 'We reply on WhatsApp', body: 'Someone on the team replies to that number within one working day and confirms the details.' },
      { title: 'We collect the piece', body: 'We agree a time to collect it from your address, or you hand it in at the atelier.' },
      { title: 'Inspection, then exchange or refund', body: 'Once the piece arrives and is checked, we complete the exchange or refund it the way you agreed.' },
    ],
    orderStateTitle: 'What happens to your order',
    orderStateBody:
      'Your order keeps its current status, usually “delivered”, after a return request is filed. The site does not change the order status or the stock on its own; the team updates it once the piece is back and checked. Filing a request is not an approval.',
    orderStateNote:
      'The window runs from the day you received the piece. The site does not know that date, because delivery is arranged on WhatsApp, so it uses the order date as an estimate and the team checks the real date when it reviews the request. If delivery came late, say so in the notes.',
    automationTitle: 'What is automatic and what a person does',
    automationIntro: 'This table is the line between the site and the team, so you know what to wait for and who to wait for.',
    automationColumns: { step: 'Step', who: 'Who does it' },
    automationRows: [
      { step: 'Filing the request and storing it with a reference', who: 'Automatic, on submit', automatic: true },
      { step: 'A reply to you on WhatsApp', who: 'A person on the team, within one working day', automatic: false },
      { step: 'Approving or refusing the return', who: 'A person on the team', automatic: false },
      { step: 'Arranging collection of the piece', who: 'A person on the team', automatic: false },
      { step: 'Inspecting the piece', who: 'A person on the team', automatic: false },
      {
        step: 'Exchange or refund',
        who: 'A person on the team. Online payment is not live yet, so the refund is cash, a bank transfer or a wallet, agreed with you',
        automatic: false,
      },
      { step: 'Updating the order status in the system', who: 'A person on the team', automatic: false },
    ],
    notAutomatedTitle: 'What the site does not do yet',
    notAutomated: [
      'There is no automatic refund.',
      'A collection cannot be scheduled from the site.',
      'There is no live tracking of a return request; the form below shows the status that is recorded.',
    ],
    formTitle: 'File a return or exchange',
    formIntro: 'Everything you write here is stored as a request for the team. Nothing is deducted or refunded automatically.',
    form: {
      orderNumber: 'Order number',
      orderNumberHint: 'As it appears in the confirmation, for example VH-20261209-A1B2',
      phone: 'The phone you ordered with',
      phoneHint: 'For example 01012345678',
      kind: 'Request type',
      reason: 'Reason',
      items: 'Which pieces?',
      itemsHint: 'Piece name or size, for example Ashraf suit — size 50 navy',
      note: 'Notes',
      noteHint: 'Anything that helps the team: when it arrived, a defect you noticed, a time that suits you for collection',
      submit: 'Send the request',
    },
    kinds: { return: 'Return', exchange: 'Exchange' },
    reasons: {
      size: 'The size is wrong',
      fit: 'The cut does not suit me',
      colour: 'The colour differs from the photograph',
      quality: 'The piece is defective',
      'wrong-item': 'A different piece arrived',
      'changed-mind': 'I changed my mind',
      other: 'Another reason',
    },
    lookupTitle: 'Check a request you already filed',
    lookupIntro: 'With the order number and the same phone. It shows the recorded status and nothing more.',
    lookupSubmit: 'Show the status',
    statuses: {
      requested: { label: 'Under review', meaning: 'We have the request. The team reviews it and replies on WhatsApp within one working day.' },
      approved: { label: 'Approved', meaning: 'The team approved the request and is waiting for the piece. Agree a collection time if you have not.' },
      rejected: { label: 'Not approved', meaning: 'Read the team’s message on WhatsApp for the reason; you can reply to that message to contest it.' },
      collected: { label: 'Piece received', meaning: 'We have the piece and it is being inspected.' },
      refunded: { label: 'Exchange or refund completed', meaning: 'The exchange or the refund was completed the way you agreed.' },
      closed: { label: 'Closed', meaning: 'The request is closed. If something is still open, message us on WhatsApp.' },
    },
    contactTitle: 'If you need something urgently',
    contactBody: 'Message us on WhatsApp. A person on the team reads it, not a system.',
    contactCta: 'Open WhatsApp',
    contactMissing: 'The maison’s WhatsApp number is not configured in this build; use the order email or visit the atelier.',
    legalTitle: 'The legal basis',
    legalBody:
      'The windows above come from Egypt’s Consumer Protection Law 181/2018: Article 17 (return or exchange within 14 days of receipt, no reason required), Article 21 (30 days for defective goods) and Article 40 (14 days to withdraw from a distance contract). This page explains what we do; it is not legal advice. If your case is unusual, message us before you send anything.',
    legalLinks: [
      { label: 'Egyptian Consumer Protection Agency', href: 'https://cpa.gov.eg' },
      { label: 'The law in English', href: 'https://consortiolawfirm.com/egyptian-consumer-protection-law-181-2018-english-translation/' },
    ],
    messages: {
      ok: 'Your request is filed. The team replies on WhatsApp within one working day.\nReference: {ref}',
      okOutsideWindow:
        'Your request is filed, but the order date is older than 14 days. The team checks the actual delivery date and replies on WhatsApp.\nReference: {ref}',
      duplicate: 'There is already an open return request for this order.\nReference: {ref}\nTrack it with the form below.',
      orderNotFound: 'We could not find an order with that number. Check the number in the WhatsApp confirmation, or message us.',
      phoneMismatch: 'That phone does not match the one on this order. Try the number you ordered with, or message us on WhatsApp.',
      invalidOrder: 'Write the order number as it arrived in the confirmation, for example VH-20261209-A1B2',
      invalidPhone: 'Write a valid Egyptian phone number, for example 01012345678',
      rateLimited: 'Too many attempts from this number. Try again shortly, or message us on WhatsApp.',
      failed: 'The request was not filed. Try again, and if it repeats message us on WhatsApp.',
      noRequest: 'No return request is recorded against this order. If you just sent one, try again in a minute, or message us.',
      lookupStatus: 'Order {order} — {label}: {meaning} (last update {date})',
    },
  },
};
