import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('settings', (t) => {
    t.string('key', 80).primary();
    t.json('value').notNullable();
    t.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
  });
  await knex.schema.createTable('image_tryon_usage', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.string('provider', 40).notNullable();
    t.string('model', 100).notNullable();
    t.bigInteger('product_id').unsigned().nullable().references('products.id').onDelete('SET NULL');
    t.bigInteger('garment_asset_id').unsigned().nullable().references('garment_assets.id').onDelete('SET NULL');
    t.enu('status', ['started', 'success', 'failed']).notNullable().defaultTo('started');
    t.specificType('visitor_hash', 'CHAR(64)').notNullable();
    t.specificType('ip_hash', 'CHAR(64)').notNullable();
    t.decimal('reserved_cost_usd', 10, 4).notNullable().defaultTo(0);
    t.decimal('cost_usd', 10, 4).notNullable().defaultTo(0);
    t.integer('duration_ms').unsigned().nullable();
    t.dateTime('finished_at').nullable();
    t.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    t.index(['created_at']);
    t.index(['status', 'created_at']);
    t.index(['visitor_hash', 'created_at']);
    t.index(['ip_hash', 'created_at']);
    t.index(['product_id', 'created_at']);
  });
  await knex.schema.createTable('audit_log', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.bigInteger('user_id').unsigned().nullable().references('users.id').onDelete('SET NULL');
    t.string('action', 60).notNullable();
    t.string('entity', 60).notNullable();
    t.bigInteger('entity_id').nullable();
    t.json('meta').nullable();
    t.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    t.index(['entity', 'entity_id']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('audit_log');
  await knex.schema.dropTableIfExists('image_tryon_usage');
  await knex.schema.dropTableIfExists('settings');
}
