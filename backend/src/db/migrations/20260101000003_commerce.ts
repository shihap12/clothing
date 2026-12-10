import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('carts', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.bigInteger('user_id').unsigned().notNullable().unique().references('users.id').onDelete('CASCADE');
    t.timestamps(true, true);
  });
  await knex.schema.createTable('cart_items', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.bigInteger('cart_id').unsigned().notNullable().references('carts.id').onDelete('CASCADE');
    t.bigInteger('variant_id').unsigned().notNullable().references('product_variants.id').onDelete('CASCADE');
    t.integer('qty').notNullable();
    t.timestamps(true, true);
    t.unique(['cart_id', 'variant_id']);
  });
  await knex.schema.createTable('orders', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.string('order_number', 20).nullable().unique();
    t.bigInteger('user_id').unsigned().notNullable().references('users.id');
    t.enu('status', ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']).notNullable().defaultTo('pending');
    t.enu('payment_method', ['cod', 'online']).notNullable().defaultTo('cod');
    t.enu('payment_status', ['unpaid', 'paid', 'refunded']).notNullable().defaultTo('unpaid');
    t.decimal('subtotal', 10, 2).notNullable();
    t.decimal('shipping_fee', 10, 2).notNullable();
    t.decimal('total', 10, 2).notNullable();
    t.specificType('currency', 'CHAR(3)').notNullable();
    t.string('customer_name', 120).notNullable();
    t.string('customer_phone', 30).notNullable();
    t.string('city', 80).notNullable();
    t.string('address', 300).notNullable();
    t.string('notes', 500).nullable();
    t.timestamps(true, true);
    t.index(['status']);
    t.index(['created_at']);
    t.index(['customer_phone']);
  });
  await knex.schema.createTable('order_items', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.bigInteger('order_id').unsigned().notNullable().references('orders.id').onDelete('CASCADE');
    t.bigInteger('variant_id').unsigned().nullable().references('product_variants.id').onDelete('SET NULL');
    t.bigInteger('product_id').unsigned().nullable().references('products.id').onDelete('SET NULL');
    t.string('product_name_snapshot', 200).notNullable();
    t.string('color_snapshot', 60).notNullable();
    t.string('size_snapshot', 10).notNullable();
    t.decimal('unit_price', 10, 2).notNullable();
    t.integer('qty').notNullable();
    t.decimal('line_total', 10, 2).notNullable();
  });
  await knex.schema.createTable('order_status_history', (t) => {
    t.bigIncrements('id').unsigned().primary();
    t.bigInteger('order_id').unsigned().notNullable().references('orders.id').onDelete('CASCADE');
    t.string('status', 20).notNullable();
    t.bigInteger('changed_by').unsigned().nullable().references('users.id').onDelete('SET NULL');
    t.string('note', 300).nullable();
    t.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  for (const table of ['order_status_history', 'order_items', 'orders', 'cart_items', 'carts']) {
    await knex.schema.dropTableIfExists(table);
  }
}
