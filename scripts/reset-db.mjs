import { rm } from 'node:fs/promises';
import { join } from 'node:path';

const path = process.env.DATABASE_PATH ?? join(process.cwd(), 'data', 'vh.db');
for (const suffix of ['', '-wal', '-shm']) {
  await rm(`${path}${suffix}`, { force: true });
}
console.log(`Removed ${path}. The next request reseeds the demo catalogue.`);
