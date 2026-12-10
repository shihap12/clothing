import { env, isProd } from '../../config/env.js';
import { logger } from '../../core/logger.js';
import { db } from '../knex.js';
import { seedCategories } from '../seeds/catalog.seed.js';
import { seedOrders } from '../seeds/orders.seed.js';
import { seedProducts } from '../seeds/products.seed.js';
import { resetDatabase } from '../seeds/reset.js';
import { seedUsers } from '../seeds/users.seed.js';
import { DEFAULT_SETTINGS } from '../../modules/settings/settings.defaults.js';
import { settingsRepo } from '../../modules/settings/settings.repository.js';

if (isProd) throw new Error('Refusing to seed a production database');

/** Resets the database and loads demo data. Garment photos stay in draft for admin review. */
await db.migrate.latest();
await resetDatabase(db);
await settingsRepo.upsertMany({ ...DEFAULT_SETTINGS });
const { ownerId, customerIds } = await seedUsers(db);
const categoryIds = await seedCategories(db);
await seedProducts(db, categoryIds, ownerId);
await seedOrders(db, customerIds);
logger.info({ owner: env.SEED_OWNER_EMAIL }, 'seed complete');
await db.destroy();
