import { pgTable, serial, varchar, boolean, timestamp, integer, text, decimal, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { customers } from './customer'
import { products } from './product'
import { languages } from './localisation'

// ── order_statuses ──
export const orderStatuses = pgTable('order_statuses', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 100 }).notNull(),
}, (table) => [
  index('order_statuses_tenant_lang_idx').on(table.tenantId, table.languageId),
])

export const orderStatusesRelations = relations(orderStatuses, ({ one }) => ({
  tenant: one(tenants, {
    fields: [orderStatuses.tenantId],
    references: [tenants.id],
  }),
  language: one(languages, {
    fields: [orderStatuses.languageId],
    references: [languages.id],
  }),
}))

// ── orders ──
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  customerId: integer('customer_id').references(() => customers.id),
  orderStatusId: integer('order_status_id').notNull().references(() => orderStatuses.id),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  paymentFirstName: varchar('payment_first_name', { length: 100 }),
  paymentLastName: varchar('payment_last_name', { length: 100 }),
  paymentAddress1: varchar('payment_address_1', { length: 255 }),
  paymentCity: varchar('payment_city', { length: 100 }),
  paymentPostcode: varchar('payment_postcode', { length: 20 }),
  paymentCountry: varchar('payment_country', { length: 100 }),
  paymentZone: varchar('payment_zone', { length: 100 }),
  paymentMethod: varchar('payment_method', { length: 255 }),
  paymentCode: varchar('payment_code', { length: 100 }),
  shippingFirstName: varchar('shipping_first_name', { length: 100 }),
  shippingLastName: varchar('shipping_last_name', { length: 100 }),
  shippingAddress1: varchar('shipping_address_1', { length: 255 }),
  shippingCity: varchar('shipping_city', { length: 100 }),
  shippingPostcode: varchar('shipping_postcode', { length: 20 }),
  shippingCountry: varchar('shipping_country', { length: 100 }),
  shippingZone: varchar('shipping_zone', { length: 100 }),
  shippingMethod: varchar('shipping_method', { length: 255 }),
  shippingCode: varchar('shipping_code', { length: 100 }),
  comment: text('comment'),
  total: decimal('total', { precision: 15, scale: 4 }).notNull().default('0'),
  currencyCode: varchar('currency_code', { length: 3 }).notNull(),
  currencyValue: decimal('currency_value', { precision: 15, scale: 8 }).default('1'),
  ip: varchar('ip', { length: 45 }),
  languageId: integer('language_id').references(() => languages.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('orders_tenant_id_idx').on(table.tenantId),
  index('orders_customer_id_idx').on(table.customerId),
  index('orders_status_id_idx').on(table.orderStatusId),
  index('orders_created_at_idx').on(table.createdAt),
])

export const ordersRelations = relations(orders, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [orders.tenantId],
    references: [tenants.id],
  }),
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  orderStatus: one(orderStatuses, {
    fields: [orders.orderStatusId],
    references: [orderStatuses.id],
  }),
  language: one(languages, {
    fields: [orders.languageId],
    references: [languages.id],
  }),
  products: many(orderProducts),
  totals: many(orderTotals),
  history: many(orderHistory),
}))

// ── order_products ──
export const orderProducts = pgTable('order_products', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: integer('product_id').notNull().references(() => products.id),
  name: varchar('name', { length: 255 }).notNull(),
  model: varchar('model', { length: 100 }),
  quantity: integer('quantity').notNull(),
  price: decimal('price', { precision: 15, scale: 4 }).notNull(),
  total: decimal('total', { precision: 15, scale: 4 }).notNull(),
  tax: decimal('tax', { precision: 15, scale: 4 }).default('0'),
}, (table) => [
  index('order_products_order_id_idx').on(table.orderId),
])

export const orderProductsRelations = relations(orderProducts, ({ one, many }) => ({
  order: one(orders, {
    fields: [orderProducts.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderProducts.productId],
    references: [products.id],
  }),
  options: many(orderOptions),
}))

// ── order_options ──
export const orderOptions = pgTable('order_options', {
  id: serial('id').primaryKey(),
  orderProductId: integer('order_product_id').notNull().references(() => orderProducts.id, { onDelete: 'cascade' }),
  optionId: integer('option_id').notNull(),
  optionValueId: integer('option_value_id').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  value: varchar('value', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(),
}, (table) => [
  index('order_options_order_product_id_idx').on(table.orderProductId),
])

export const orderOptionsRelations = relations(orderOptions, ({ one }) => ({
  orderProduct: one(orderProducts, {
    fields: [orderOptions.orderProductId],
    references: [orderProducts.id],
  }),
}))

// ── order_totals ──
export const orderTotals = pgTable('order_totals', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  code: varchar('code', { length: 50 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  value: decimal('value', { precision: 15, scale: 4 }).notNull(),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('order_totals_order_id_idx').on(table.orderId),
])

export const orderTotalsRelations = relations(orderTotals, ({ one }) => ({
  order: one(orders, {
    fields: [orderTotals.orderId],
    references: [orders.id],
  }),
}))

// ── order_history ──
export const orderHistory = pgTable('order_history', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  orderStatusId: integer('order_status_id').notNull().references(() => orderStatuses.id),
  comment: text('comment'),
  notify: boolean('notify').default(false),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('order_history_order_id_idx').on(table.orderId),
])

export const orderHistoryRelations = relations(orderHistory, ({ one }) => ({
  order: one(orders, {
    fields: [orderHistory.orderId],
    references: [orders.id],
  }),
  orderStatus: one(orderStatuses, {
    fields: [orderHistory.orderStatusId],
    references: [orderStatuses.id],
  }),
}))
