export const PERMISSIONS = ['orders', 'returns', 'appointments', 'catalog', 'customers', 'content', 'publish', 'audit', 'team'] as const;
export type Permission = (typeof PERMISSIONS)[number];

export const STAFF_ROLES: Record<string, { en: string; ar: string; can: Permission[] }> = {
  manager: { en: 'Store manager', ar: 'مدير المتجر', can: ['orders', 'returns', 'appointments', 'catalog', 'customers', 'content', 'publish', 'audit'] },
  sales: { en: 'Sales & service', ar: 'المبيعات وخدمة العملاء', can: ['orders', 'returns', 'customers'] },
  inventory: { en: 'Catalogue & stock', ar: 'المنتجات والمخزون', can: ['catalog'] },
  atelier: { en: 'Atelier', ar: 'الأتيليه', can: ['appointments', 'customers'] },
  content: { en: 'Content editor', ar: 'محرر المحتوى', can: ['content'] },
  reviewer: { en: 'Content reviewer', ar: 'مراجع المحتوى', can: ['content', 'publish'] },
  auditor: { en: 'Auditor', ar: 'مراجع', can: ['audit'] },
};

/** The owner can do everything. Staff created before roles existed keep what they had: everything but the team. */
export function permissionsOf(user: { role: string; staff_role?: string | null }): Permission[] {
  if (user.role === 'owner') return [...PERMISSIONS];
  if (user.role !== 'staff') return [];
  return STAFF_ROLES[user.staff_role ?? 'manager']?.can ?? [];
}
