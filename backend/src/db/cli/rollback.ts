import { db } from '../knex.js';
import { logger } from '../../core/logger.js';

const [batch, reverted] = await db.migrate.rollback();
logger.info({ batch, reverted }, 'migrations rolled back');
await db.destroy();
