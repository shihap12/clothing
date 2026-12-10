import { db } from '../../db/knex.js';

export const settingsRepo = {
  async all(): Promise<Record<string, unknown>> {
    const rows = await db('settings').select('key', db.raw('CAST(?? AS CHAR) AS ??', ['value', 'value']));
    // CAST keeps JSON serialized consistently across MySQL and MariaDB drivers.
    return Object.fromEntries(rows.map((r: { key: string; value: string }) => [r.key, JSON.parse(r.value) as unknown]));
  },
  async upsertMany(values: Record<string, unknown>) {
    const rows = Object.entries(values).map(([key, value]) => ({ key, value: JSON.stringify(value) }));
    if (!rows.length) return;
    await db('settings').insert(rows).onConflict('key').merge(['value', 'updated_at']);
  },
};
