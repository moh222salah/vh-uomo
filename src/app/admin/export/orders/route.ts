import { requireCan } from '@/lib/auth';
import { ordersCsv } from '@/lib/orders';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  await requireCan('orders');
  const csv = await ordersCsv();
  return new Response(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="vh-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  });
}
