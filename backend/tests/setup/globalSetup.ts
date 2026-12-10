import fs from 'node:fs';

/** Migrates the test database once before the suite. */
export default async function setup() {
  if (fs.existsSync('.env')) process.loadEnvFile('.env');
  process.env.NODE_ENV = 'test';
  const { db } = await import('../../src/db/knex.js');
  await db.migrate.latest();
  await db.destroy();
}
