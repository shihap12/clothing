import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('categories', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.string('name_ar', 120).notNullable();
    t.string('slug', 140).notNullable().unique();
    t.bigInteger('parent_id').unsigned().nullable().references('categories.id').onDelete('SET NULL');
    t.integer('sort_order').notNullable().defaultTo(0);
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
  });
  await knex.schema.createTable('products', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.bigInteger('category_id').unsigned().nullable().references('categories.id').onDelete('SET NULL');
    t.string('name_ar', 200).notNullable();
    t.string('slug', 220).notNullable().unique();
    t.text('description_ar').nullable();
    t.decimal('base_price', 10, 2).notNullable();
    t.decimal('compare_at_price', 10, 2).nullable();
    t.enu('garment_type', ['top', 'dress', 'bottom', 'other']).notNullable();
    t.boolean('is_published').notNullable().defaultTo(false);
    t.boolean('is_featured').notNullable().defaultTo(false);
    t.bigInteger('created_by').unsigned().nullable().references('users.id').onDelete('SET NULL');
    t.timestamps(true, true);
    t.index(['is_published', 'created_at']);
    t.index(['base_price']);
  });
  await knex.schema.createTable('product_images', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.bigInteger('product_id').unsigned().notNullable().references('products.id').onDelete('CASCADE');
    t.string('path', 500).notNullable();
    t.string('alt_ar', 200).nullable();
    t.integer('sort_order').notNullable().defaultTo(0);
    t.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });
  await knex.schema.createTable('garment_assets', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.bigInteger('product_id').unsigned().notNullable().references('products.id').onDelete('CASCADE');
    t.specificType('color_hex', 'CHAR(7)').notNullable();
    t.string('color_name_ar', 60).nullable();
    t.string('original_path', 500).notNullable();
    t.string('normalized_path', 500).notNullable();
    t.enu('status', ['draft', 'approved', 'rejected']).notNullable().defaultTo('draft');
    t.bigInteger('approved_by').unsigned().nullable().references('users.id').onDelete('SET NULL');
    t.dateTime('approved_at').nullable();
    t.timestamps(true, true);
    t.unique(['product_id', 'color_hex']);
    t.index(['status']);
  });
  await knex.schema.createTable('product_variants', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.bigInteger('product_id').unsigned().notNullable().references('products.id').onDelete('CASCADE');
    t.string('color_name_ar', 60).notNullable();
    t.specificType('color_hex', 'CHAR(7)').notNullable();
    t.string('size', 10).notNullable();
    t.string('sku', 60).notNullable().unique();
    t.decimal('price_override', 10, 2).nullable();
    t.integer('stock_qty').notNullable().defaultTo(0);
    t.decimal('fit_scale', 4, 3).nullable();
    t.bigInteger('garment_asset_id')
      .unsigned()
      .nullable()
      .references('garment_assets.id')
      .onDelete('SET NULL');
    t.boolean('is_active').notNullable().defaultTo(true);
    t.timestamps(true, true);
    t.unique(['product_id', 'color_hex', 'size']);
    t.index(['size']);
    t.index(['color_hex']);
  });
}

export async function down(knex: Knex): Promise<void> {
  for (const table of ['product_variants', 'garment_assets', 'product_images', 'products', 'categories']) {
    await knex.schema.dropTableIfExists(table);
  }
}
