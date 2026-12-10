import type { Knex } from 'knex';

const LEGACY_MIGRATIONS = [
  '20260101000006_live_tryon.ts',
  '20260101000007_live_tryon_settings.ts',
];

export async function up(knex: Knex): Promise<void> {
  if (await knex.schema.hasTable('tryon_usage')) await knex.schema.dropTable('tryon_usage');
  if (await knex.schema.hasTable('garment_jobs')) await knex.schema.dropTable('garment_jobs');

  if (!(await knex.schema.hasTable('image_tryon_usage'))) {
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
  }

  if (await knex.schema.hasColumn('products', 'tryon_prompt')) {
    await knex.schema.alterTable('products', (table) => table.dropColumn('tryon_prompt'));
  }

  for (const column of ['debug_overlay_path', 'mask_path', 'processing_error']) {
    if (await knex.schema.hasColumn('garment_assets', column)) {
      await knex.schema.alterTable('garment_assets', (table) => table.dropColumn(column));
    }
  }

  const legacySettings = [
    'live_tryon_enabled',
    'live_daily_budget_usd',
    'live_cost_per_second_usd',
    'live_max_session_seconds',
    'live_sessions_per_visitor_per_hour',
    'live_max_concurrent_sessions',
    'live_fast_mode',
    'live_model',
    'live_tryon_prompt',
    'decart_api_key',
  ];
  if (await knex.schema.hasTable('settings')) {
    await knex('settings').whereIn('key', legacySettings).delete();
    const newSettings = [
      { key: 'image_tryon_enabled', value: JSON.stringify(true) },
      { key: 'image_tryon_daily_budget_usd', value: JSON.stringify(10) },
      { key: 'image_tryon_visitor_hourly_limit', value: JSON.stringify(3) },
      { key: 'image_tryon_visitor_daily_limit', value: JSON.stringify(5) },
      { key: 'image_tryon_ip_daily_limit', value: JSON.stringify(20) },
      { key: 'image_tryon_max_concurrent_requests', value: JSON.stringify(3) },
    ];
    for (const setting of newSettings) {
      await knex('settings').insert(setting).onConflict('key').merge({ value: setting.value });
    }
  }

  if (await knex.schema.hasTable('knex_migrations')) {
    await knex('knex_migrations').whereIn('name', LEGACY_MIGRATIONS).delete();
  }
}

export async function down(knex: Knex): Promise<void> {
  if (await knex.schema.hasTable('settings')) {
    await knex('settings')
      .whereIn('key', [
        'image_tryon_enabled',
        'image_tryon_daily_budget_usd',
        'image_tryon_visitor_hourly_limit',
        'image_tryon_visitor_daily_limit',
        'image_tryon_ip_daily_limit',
        'image_tryon_max_concurrent_requests',
      ])
      .delete();
  }
  await knex.schema.dropTableIfExists('image_tryon_usage');
}
