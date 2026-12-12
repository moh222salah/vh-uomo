import { db, queryOne, run, transaction } from './db';
import { passwordProblem } from './validation';
import { hashPassword } from './auth';

type Bi = [string, string];
type Colour = [string, string, string];

interface CollectionSeed {
  slug: string;
  name: Bi;
  tagline: Bi;
}

interface FabricSeed {
  slug: string;
  name: Bi;
  mill: string;
  composition: string;
  weight: number;
  season: string;
  note: Bi;
}

interface ProductSeed {
  slug: string;
  collection: string;
  fabric: string | null;
  name: Bi;
  summary: Bi;
  story: Bi;
  price: number;
  mtm?: boolean;
  featured?: boolean;
  sizes: string[];
  colours: Colour[];
}

const COLLECTIONS: CollectionSeed[] = [
  { slug: 'formal-suits', name: ['Formal Suits', 'بدل رسمية'], tagline: ['Boardroom weight, atelier finish', 'وزن مجلس الإدارة بلمسة أتيليه'] },
  { slug: 'tailoring', name: ['Tailoring', 'التفصيل'], tagline: ['Made to measure, kept on file', 'على المقاس ويُحفظ في ملفك'] },
  { slug: 'smart-casual', name: ['Smart Casual', 'كاجوال أنيق'], tagline: ['Soft shoulders, quiet cloth', 'أكتاف ناعمة وقماش هادئ'] },
  { slug: 'evening', name: ['Evening', 'السهرة'], tagline: ['For the hour after nine', 'للساعة التي بعد التاسعة'] },
  { slug: 'casual', name: ['Casual', 'الكاجوال'], tagline: ['Off duty, still composed', 'خارج العمل، وما زال مرتبًا'] },
  { slug: 'occasion-wear', name: ['Occasion Wear', 'ملابس المناسبات'], tagline: ['Weddings, galas, the long night', 'أفراح وحفلات وليالٍ طويلة'] },
  { slug: 'lifestyle', name: ['Lifestyle', 'لايف ستايل'], tagline: ['Leather, silk, the small things', 'جلد وحرير وتفاصيل صغيرة'] },
];

const FABRICS: FabricSeed[] = [
  { slug: 'midnight-navy-wool', name: ['Midnight Navy Wool', 'صوف كحلي'], mill: 'Vitale Barberis Canonico', composition: '100% Super 120s wool', weight: 260, season: 'All season', note: ['Super 120s, all-season', 'سوبر ١٢٠ لجميع المواسم'] },
  { slug: 'charcoal-flannel', name: ['Charcoal Flannel', 'فلانيل فحمي'], mill: 'Fox Brothers', composition: '90% wool, 10% cashmere', weight: 340, season: 'Winter', note: ['Soft, winter weight', 'خفيف ودافئ للشتاء'] },
  { slug: 'black-barathea', name: ['Black Barathea', 'براتيا أسود'], mill: 'Holland & Sherry', composition: '100% wool', weight: 300, season: 'Evening', note: ['The evening classic', 'كلاسيكية السهرة'] },
  { slug: 'grey-chalk-stripe', name: ['Grey Chalk Stripe', 'رمادي بخط طباشيري'], mill: 'Dormeuil', composition: '100% wool', weight: 280, season: 'All season', note: ['Boardroom ready', 'جاهز لغرفة الاجتماعات'] },
  { slug: 'camel-wool-cashmere', name: ['Camel Wool-Cashmere', 'صوف وكشمير كامل'], mill: 'Loro Piana', composition: '70% wool, 30% cashmere', weight: 420, season: 'Winter', note: ['Warm and refined', 'دافئ وراقٍ'] },
  { slug: 'ivory-linen', name: ['Ivory Linen', 'كتان عاجي'], mill: 'Solbiati', composition: '100% linen', weight: 180, season: 'Summer', note: ['Open weave, Cairo heat', 'نسيج مفتوح لحرارة القاهرة'] },
  { slug: 'olive-cotton-twill', name: ['Olive Cotton Twill', 'تويل قطني زيتي'], mill: 'Caccioppoli', composition: '98% cotton, 2% elastane', weight: 240, season: 'All season', note: ['Holds a crease', 'يحافظ على الكسر'] },
  { slug: 'midnight-silk-blend', name: ['Midnight Silk Blend', 'حرير كحلي'], mill: 'Drago', composition: '80% silk, 20% wool', weight: 220, season: 'Evening', note: ['Quiet sheen', 'لمعة هادئة'] },
];

const SUIT_SIZES = ['46', '48', '50', '52', '54', '56'];
const TOPS = ['S', 'M', 'L', 'XL', 'XXL'];

const PRODUCTS: ProductSeed[] = [
  {
    slug: 'ashraf-two-piece-suit', collection: 'formal-suits', fabric: 'midnight-navy-wool',
    name: ['The Ashraf Two-Piece Suit', 'بدلة أشرف قطعتين'],
    summary: ['Half-canvassed jacket, straight-leg trouser, cut in Super 120s navy.', 'جاكيت نصف مبطن وبنطلون مستقيم من صوف كحلي سوبر ١٢٠.'],
    story: ['Our house cut: a soft Neapolitan shoulder, a suppressed waist and a trouser that breaks once. The jacket is half-canvassed so the line stays quiet from shoulder to shoe.', 'قصة البيت: كتف نابولي ناعم ووسط مشدود وبنطال بكسر واحد. الجاكيت نصف مبطن فيبقى الخط هادئًا من الكتف إلى الحذاء.'],
    price: 2_850_000, featured: true, sizes: SUIT_SIZES,
    colours: [['Midnight Navy', 'كحلي منتصف الليل', '#1c2434'], ['Charcoal', 'فحمي', '#3a3d42']],
  },
  {
    slug: 'cairo-charcoal-flannel-suit', collection: 'formal-suits', fabric: 'charcoal-flannel',
    name: ['Cairo Charcoal Flannel Suit', 'بدلة فلانيل فحمي'],
    summary: ['Fox Brothers flannel, unlined body, patch pockets.', 'فلانيل فوكس براذرز بجسم غير مبطن وجيوب خارجية.'],
    story: ['Built for the months when the city cools and the diary does not. The flannel is brushed twice so it reads soft under office light.', 'مصممة للأشهر التي يبرد فيها المدينة ولا يهدأ فيها الجدول. الفلانيل مفروشة مرتين لتبدو ناعمة تحت إضاءة المكتب.'],
    price: 2_600_000, featured: true, sizes: SUIT_SIZES,
    colours: [['Charcoal', 'فحمي', '#3a3d42'], ['Grey', 'رمادي', '#5b6068']],
  },
  {
    slug: 'barathea-evening-suit', collection: 'evening', fabric: 'black-barathea',
    name: ['Barathea Evening Suit', 'بدلة سهرة براتيا'],
    summary: ['Peak lapel in grosgrain, satin stripe trouser.', 'ياقة حادة بالجروجرين وبنطلون بشريط ساتان.'],
    story: ['The dinner suit is the one garment that must never announce itself. Barathea absorbs light; the stripe does the talking.', 'بدلة العشاء هي القطعة التي لا يجب أن تعلن عن نفسها. البراتيا تمتص الضوء ويبقى الشريط هو المتحدث.'],
    price: 3_200_000, featured: true, sizes: SUIT_SIZES,
    colours: [['Black', 'أسود', '#111214']],
  },
  {
    slug: 'chalk-stripe-boardroom-suit', collection: 'formal-suits', fabric: 'grey-chalk-stripe',
    name: ['Chalk Stripe Boardroom Suit', 'بدلة بخط طباشيري'],
    summary: ['Dormeuil cloth, single-breasted, two-button front.', 'قماش دورميل بصدر واحد وزرين أماميين.'],
    story: ['A stripe carries authority only when it is wide enough to be intentional. Ours runs wide on a mid-grey ground.', 'الخط يحمل سلطة عندما يكون عريضًا بما يكفي ليكون مقصودًا. خطنا عريض على خلفية رمادية.'],
    price: 2_950_000, sizes: SUIT_SIZES,
    colours: [['Mid Grey', 'رمادي متوسط', '#6a6f76']],
  },
  {
    slug: 'camel-cashmere-overcoat', collection: 'smart-casual', fabric: 'camel-wool-cashmere',
    name: ['Camel Cashmere Overcoat', 'بالطو كشمير كامل'],
    summary: ['Single-breasted, below the knee, Loro Piana wool-cashmere.', 'صدر واحد وتحت الركبة من صوف وكشمير لورو بيانا.'],
    story: ['The coat is the first thing seen and the last thing remembered. Ours is cut a half size large to sit over tailoring.', 'البالطو أول ما يُرى وآخر ما يُذكر. مقاسنا نصف مقاس أكبر ليركب فوق البدلة.'],
    price: 3_400_000, featured: true, sizes: SUIT_SIZES,
    colours: [['Camel', 'كامل', '#b08b5a'], ['Charcoal', 'فحمي', '#3a3d42']],
  },
  {
    slug: 'ivory-linen-shirt', collection: 'smart-casual', fabric: 'ivory-linen',
    name: ['Ivory Linen Shirt', 'قميص كتان عاجي'],
    summary: ['Solbiati linen, mother-of-pearl buttons, one-piece collar.', 'كتان سولبياتي وأزرار صدَف وياقة قطعة واحدة.'],
    story: ['Linen creases. That is the point: it is the only cloth that records the day you had.', 'الكتان يتجعد. وهذه هي الفكرة: هو القماش الوحيد الذي يسجل يومك.'],
    price: 480_000, sizes: TOPS,
    colours: [['Ivory', 'عاجي', '#efe9dd'], ['Sky', 'سماوي', '#c9d8e4']],
  },
  {
    slug: 'olive-cotton-twill-chino', collection: 'casual', fabric: 'olive-cotton-twill',
    name: ['Olive Cotton Twill Chino', 'بنطلون تويل زيتي'],
    summary: ['Mid-rise, tapered, garment-dyed cotton twill.', 'وسط عالٍ وقصة مستدقة من تويل قطني مصبوغ.'],
    story: ['Cut with a touch of stretch so it survives a Cairo summer without losing its line.', 'مصمم بلمسة مرونة ليصمد في صيف القاهرة دون أن يفقد خطه.'],
    price: 560_000, sizes: SUIT_SIZES,
    colours: [['Olive', 'زيتي', '#4d5340'], ['Stone', 'حجري', '#b6ab97']],
  },
  {
    slug: 'midnight-silk-dinner-jacket', collection: 'evening', fabric: 'midnight-silk-blend',
    name: ['Midnight Silk Dinner Jacket', 'جاكيت عشاء حريري'],
    summary: ['Shawl collar, silk-wool, unlined for the summer season.', 'ياقة شال من حرير وصوف غير مبطن لموسم الصيف.'],
    story: ['Midnight blue reads blacker than black under artificial light, which is why the maison keeps it for after dark.', 'الكحلي يبدو أشد سوادًا من الأسود تحت الإضاءة الصناعية، ولهذا تحتفظ به الميزون لما بعد الغروب.'],
    price: 3_800_000, featured: true, sizes: SUIT_SIZES,
    colours: [['Midnight', 'كحلي داكن', '#161a2b']],
  },
  {
    slug: 'made-to-measure-two-piece', collection: 'tailoring', fabric: 'midnight-navy-wool',
    name: ['Made-to-Measure Two-Piece', 'بدلة تفصيل قطعتين'],
    summary: ['Measurements taken once, paper pattern kept on file, two fittings.', 'مقاسات تُؤخذ مرة، وباترون ورقي يُحفظ، وبروفتان.'],
    story: ['The atelier keeps your pattern on file. Every later commission starts from a garment that already fits.', 'يحفظ الأتيليه باترونك في ملفك، فتبدأ كل قطعة تالية من ملابس تناسبك فعلًا.'],
    price: 4_200_000, mtm: true, sizes: ['MTO'],
    colours: [['Midnight Navy', 'كحلي منتصف الليل', '#1c2434'], ['Charcoal', 'فحمي', '#3a3d42'], ['Camel', 'كامل', '#b08b5a']],
  },
  {
    slug: 'made-to-measure-three-piece', collection: 'tailoring', fabric: 'charcoal-flannel',
    name: ['Made-to-Measure Three-Piece', 'بدلة تفصيل ثلاث قطع'],
    summary: ['Jacket, waistcoat and trouser cut from one bolt.', 'جاكيت وصديري وبنطلون من نفس القماش.'],
    story: ['A three-piece hides nothing: the waistcoat must meet the trouser exactly. We cut both from the same length of cloth.', 'البدلة الثلاث قطع لا تخفي شيئًا: يجب أن يلتقي الصديري بالبنطلون بدقة، ولذلك نقصهما من نفس الطول.'],
    price: 5_200_000, mtm: true, sizes: ['MTO'],
    colours: [['Charcoal', 'فحمي', '#3a3d42'], ['Grey', 'رمادي', '#5b6068']],
  },
  {
    slug: 'occasion-waistcoat', collection: 'occasion-wear', fabric: 'midnight-silk-blend',
    name: ['Occasion Waistcoat', 'صديري مناسبات'],
    summary: ['Silk-wool waistcoat with an adjustable back strap.', 'صديري حرير وصوف بحزام خلفي قابل للضبط.'],
    story: ['Worn under a morning coat or alone at a summer wedding. The back strap is the only adjustment a waistcoat should need.', 'يُلبس تحت جاكيت الصباح أو وحده في فرح صيفي. الحزام الخلفي هو الضبط الوحيد الذي يحتاجه الصديري.'],
    price: 790_000, sizes: TOPS,
    colours: [['Midnight', 'كحلي داكن', '#161a2b'], ['Ivory', 'عاجي', '#efe9dd']],
  },
  {
    slug: 'merino-roll-neck', collection: 'casual', fabric: 'charcoal-flannel',
    name: ['Merino Roll Neck', 'رول نك ميرينو'],
    summary: ['Extra-fine merino, 12-gauge knit, ribbed collar.', 'ميرينو فائق النعومة بحياكة ١٢ وياقة مضلعة.'],
    story: ['The piece that makes a suit look unbothered. Knitted in Italy, finished flat so the collar keeps its shape.', 'القطعة التي تجعل البدلة تبدو غير متكلفة. محبوكة في إيطاليا ومنتهية بشكل مسطح لتحافظ الياقة على شكلها.'],
    price: 640_000, sizes: TOPS,
    colours: [['Charcoal', 'فحمي', '#3a3d42'], ['Navy', 'كحلي', '#1c2434'], ['Camel', 'كامل', '#b08b5a']],
  },
  {
    slug: 'calf-leather-belt', collection: 'lifestyle', fabric: null,
    name: ['Calf Leather Belt', 'حزام جلد طبيعي'],
    summary: ['Vegetable-tanned calf, solid brass buckle, 30mm.', 'جلد بقري مدبوغ نباتيًا وإبزيم نحاسي ٣٠ مم.'],
    story: ['Cut from the same tannery the atelier uses for shoe repairs, with a buckle that can be replaced rather than thrown away.', 'مقطوع من نفس المدبغة التي يستخدمها الأتيليه لإصلاح الأحذية، بإبزيم يُستبدل بدلًا من التخلص من الحزام.'],
    price: 320_000, sizes: ['S', 'M', 'L', 'XL'],
    colours: [['Cognac', 'كونياك', '#8a5a33'], ['Black', 'أسود', '#111214']],
  },
  {
    slug: 'silk-pocket-square', collection: 'lifestyle', fabric: 'midnight-silk-blend',
    name: ['Silk Pocket Square', 'منديل جيب حريري'],
    summary: ['Hand-rolled silk, 33cm, cut on the bias.', 'حرير ملفوف يدويًا ٣٣ سم مقصوص بشكل مائل.'],
    story: ['Hand-rolled edges take an hour each and are the difference between a square that sits and one that slumps.', 'الحواف الملفوفة يدويًا تستغرق ساعة لكل منديل، وهي الفرق بين منديل يثبت وآخر يترهل.'],
    price: 210_000, sizes: ['One size'],
    colours: [['Midnight', 'كحلي داكن', '#161a2b'], ['Camel', 'كامل', '#b08b5a'], ['Ivory', 'عاجي', '#efe9dd']],
  },
];

function colourSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/** Stock pattern: deterministic, varied, with a few deliberate sell-outs. */
function stockFor(productIndex: number, sizeIndex: number, colourIndex: number): number {
  if ((productIndex + sizeIndex + colourIndex) % 11 === 0) return 0;
  if ((productIndex * 3 + sizeIndex) % 7 === 0) return 1;
  return 2 + ((productIndex * 5 + sizeIndex * 2 + colourIndex) % 6);
}

/**
 * Creates one seeded account from a password the operator supplied. A missing password means the
 * account is not created; it never means a default is used. An account that already exists is left
 * exactly as it is, so a password changed in the console is never overwritten by a later seed.
 */
async function seedAccount(
  email: string,
  password: string | undefined,
  name: string,
  phone: string,
  role: string,
  tier: string,
): Promise<void> {
  if (!password) return;
  const problem = passwordProblem(password);
  if (problem) throw new Error(`The seed password for ${email} is not usable: ${problem}`);
  await run(
    "INSERT INTO users (email, password_hash, name, phone, role, membership_tier, membership_since) VALUES (?, ?, ?, ?, ?, ?, datetime('now')) ON CONFLICT (email) DO NOTHING",
    [email, await hashPassword(password), name, phone, role, tier],
  );
}

export async function ensureSeed(): Promise<void> {
  const existing = await queryOne<{ count: number }>('SELECT COUNT(*) AS count FROM collections');
  if (existing && Number(existing.count) > 0) return;
  if (process.env.SEED_DEMO !== 'true') return;
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PRODUCTION_DEMO_SEED !== 'true') return;

  await transaction(async () => {
    for (const [index, collection] of COLLECTIONS.entries()) {
      await run('INSERT INTO collections (slug, name_en, name_ar, tagline_en, tagline_ar, position) VALUES (?, ?, ?, ?, ?, ?)', [
        collection.slug, collection.name[0], collection.name[1], collection.tagline[0], collection.tagline[1], index,
      ]);
    }

    for (const fabric of FABRICS) {
      await run(
        'INSERT INTO fabrics (slug, name_en, name_ar, mill, composition, weight_gsm, season, note_en, note_ar) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [fabric.slug, fabric.name[0], fabric.name[1], fabric.mill, fabric.composition, fabric.weight, fabric.season, fabric.note[0], fabric.note[1]],
      );
    }

    for (const [productIndex, product] of PRODUCTS.entries()) {
      const inserted = await run(
        `INSERT INTO products (slug, collection_slug, fabric_slug, name_en, name_ar, summary_en, summary_ar, story_en, story_ar, price_cents, made_to_measure, featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
        [
          product.slug, product.collection, product.fabric, product.name[0], product.name[1],
          product.summary[0], product.summary[1], product.story[0], product.story[1],
          product.price, product.mtm ? 1 : 0, product.featured ? 1 : 0,
        ],
      );
      const productId = inserted.lastInsertRowid;

      for (const [sizeIndex, size] of product.sizes.entries()) {
        for (const [colourIndex, colour] of product.colours.entries()) {
          const [colourEn, colourAr, hex] = colour;
          const sku = `${product.slug}-${size}-${colourSlug(colourEn)}`.toUpperCase();
          const stock = product.mtm ? 25 : stockFor(productIndex, sizeIndex, colourIndex);
          await run(
            'INSERT INTO variants (product_id, size, color_en, color_ar, color_hex, sku, stock) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [productId, size, colourEn, colourAr, hex, sku, stock],
          );
        }
      }
    }

    const ownerEmail = (process.env.SEED_OWNER_EMAIL ?? 'owner@vhuomo.example').toLowerCase();
    const ownerPassword = process.env.SEED_OWNER_PASSWORD?.trim();
    // The owner account is the only way into the console, so no password is invented for it.
    // A production process refuses to seed a fresh database without one; anywhere else it says
    // so and leaves the account out (delivery protocol, law 6).
    if (!ownerPassword) {
      const reason = 'SEED_OWNER_PASSWORD is not set, so the owner account was not created.';
      if (process.env.NODE_ENV === 'production') {
        throw new Error(
          `${reason} Set it in the environment (see .env.example), or set SEED_DEMO=false if this database is already seeded.`,
        );
      }
      console.warn(`[seed] ${reason} Copy .env.example to .env, set it, and reset the database.`);
    } else {
      await seedAccount(ownerEmail, ownerPassword, 'Maison Owner', '+201000000000', 'owner', 'noir');
    }

    // The two demo accounts exist only when their own passwords are set. Their addresses stay
    // predictable so that this file and the documentation cannot drift apart.
    await seedAccount('atelier@vhuomo.example', process.env.SEED_STAFF_PASSWORD?.trim(), 'Atelier Manager', '+201000000001', 'staff', 'gold');
    await seedAccount('client@example.com', process.env.SEED_CLIENT_PASSWORD?.trim(), 'Demo Client', '+201000000002', 'customer', 'silver');
  });
}

export const SEED_COUNTS = { collections: COLLECTIONS.length, fabrics: FABRICS.length, products: PRODUCTS.length };

export async function resetSeedGuard(): Promise<void> {
  db();
}
