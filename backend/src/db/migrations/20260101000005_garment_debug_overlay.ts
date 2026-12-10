import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasColumn('garment_assets', 'debug_overlay_path'))) {
    await knex.schema.alterTable('garment_assets', (table) => {
      table.string('debug_overlay_path', 500).nullable();
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  if (await knex.schema.hasColumn('garment_assets', 'debug_overlay_path')) {
    await knex.schema.alterTable('garment_assets', (table) => {
      table.dropColumn('debug_overlay_path');
    });
  }
}
