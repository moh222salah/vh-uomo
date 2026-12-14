export type Locale = 'en' | 'ar';

export type MembershipTier = 'none' | 'silver' | 'gold' | 'noir';

export type UserRole = 'customer' | 'staff' | 'owner';

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: UserRole;
  membership_tier: MembershipTier;
  membership_since: string | null;
  staff_role?: string | null;
}

export interface Collection {
  slug: string;
  name_en: string;
  name_ar: string;
  tagline_en: string;
  tagline_ar: string;
  position: number;
}

export interface Fabric {
  slug: string;
  name_en: string;
  name_ar: string;
  mill: string;
  composition: string;
  weight_gsm: number;
  season: string;
  note_en: string;
  note_ar: string;
}

export interface Product {
  id: number;
  slug: string;
  collection_slug: string;
  fabric_slug: string | null;
  name_en: string;
  name_ar: string;
  summary_en: string;
  summary_ar: string;
  story_en: string;
  story_ar: string;
  price_cents: number;
  made_to_measure: number;
  featured: number;
  active: number;
  created_at: string;
  accent?: string;
}

export interface Variant {
  id: number;
  product_id: number;
  size: string;
  color_en: string;
  color_ar: string;
  color_hex: string;
  sku: string;
  stock: number;
}

export interface CartLine {
  variantId: number;
  productSlug: string;
  productName: string;
  size: string;
  color: string;
  unitPriceCents: number;
  qty: number;
  stock: number;
  madeToMeasure: boolean;
}

export interface Totals {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  codFeeCents: number;
  totalCents: number;
  vatPortionCents: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'in_atelier' | 'shipped' | 'delivered' | 'cancelled';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'atelier';

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  email: string;
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  governorate: string;
  notes: string | null;
  payment_method: PaymentMethod;
  shipping_method: string;
  subtotal_cents: number;
  discount_cents: number;
  shipping_cents: number;
  cod_fee_cents: number;
  total_cents: number;
  status: OrderStatus;
  created_at: string;
}
