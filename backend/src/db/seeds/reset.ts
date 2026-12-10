import type { Knex } from 'knex';

const TABLES = [
  'audit_log', 'image_tryon_usage', 'order_status_history', 'order_items', 'orders', 'cart_items', 'carts',
  'product_variants', 'garment_assets', 'product_images', 'products', 'categories',
  'password_resets', 'refresh_tokens', 'users', 'settings',
];

/** Empties every application table (development/test only). */
export async function resetDatabase(knex: Knex) {
  await knex.raw('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of TABLES) await knex(t).truncate();
  await knex.raw('SET FOREIGN_KEY_CHECKS = 1');
}
