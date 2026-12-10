import { db } from '../knex.js';
import { logger } from '../../core/logger.js';

if (await db.schema.hasTable('knex_migrations')) {
  await db('knex_migrations')
    .whereIn('name', ['20260101000006_live_tryon.ts', '20260101000007_live_tryon_settings.ts'])
    .delete();
}

const [batch, applied] = await db.migrate.latest();
logger.info({ batch, applied }, 'migrations applied');
await db.destroy();
