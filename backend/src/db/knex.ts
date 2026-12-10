import knexFactory, { type Knex } from 'knex';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env, isTest } from '../config/env.js';

const here = path.dirname(fileURLToPath(import.meta.url));

export const migrationsConfig: Knex.MigratorConfig = {
  directory: path.join(here, 'migrations'),
  loadExtensions: ['.ts', '.js'],
  tableName: 'knex_migrations',
};

export function createKnex(database = isTest ? env.TEST_DB_NAME : env.DB_NAME): Knex {
  return knexFactory({
    client: 'mysql2',
    connection: {
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      database,
      charset: 'utf8mb4',
      decimalNumbers: true,
      timezone: 'Z',
      dateStrings: false,
    },
    pool: {
      min: 0,
      max: 10,
      // Keep DB-side timestamps (CURRENT_TIMESTAMP / NOW()) in UTC, like the JS side.
      afterCreate: (conn: { query: (sql: string, cb: (err: Error | null) => void) => void }, done: (err: Error | null, conn: unknown) => void) => {
        conn.query("SET time_zone = '+00:00'", (err) => done(err, conn));
      },
    },
    migrations: migrationsConfig,
  });
}

export const db = createKnex();
