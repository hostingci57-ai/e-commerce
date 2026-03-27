import { pgTable, serial, varchar, boolean, timestamp, integer, decimal, date, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { categories } from './category'
import { products } from './product'
import { orders } from './order'
import { customers } from './customer'

// ── coupons ──
export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  name: varchar('name', { length: 255 }).notNull(),
  code: varchar('code', { length: 50 }).notNull(),
  type: varchar('type', { length: 1 }).notNull(), // P=percentage, F=fixed
  discount: decimal('discount', { precision: 15, scale: 4 }).notNull(),
  total: decimal('total', { precision: 15, scale: 4 }).default('0'),
  usesTotal: integer('uses_total').default(0),
  usesCustomer: integer('uses_customer').default(0),
  status: boolean('status').default(true),
  dateStart: date('date_start'),
  dateEnd: date('date_end'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('coupons_tenant_id_idx').on(table.tenantId),
  index('coupons_code_idx').on(table.code),
])

export const couponsRelations = relations(coupons, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [coupons.tenantId],
    references: [tenants.id],
  }),
  couponCategories: many(couponCategories),
  couponProducts: many(couponProducts),
  history: many(couponHistory),
}))

// ── coupon_categories ──
export const couponCategories = pgTable('coupon_categories', {
  couponId: integer('coupon_id').notNull().references(() => coupons.id, { onDelete: 'cascade' }),
  categoryId: integer('category_id').notNull().references(() => categories.id, { onDelete: 'cascade' }),
}, (table) => [
  uniqueIndex('coupon_categories_pk').on(table.couponId, table.categoryId),
])

export const couponCategoriesRelations = relations(couponCategories, ({ one }) => ({
  coupon: one(coupons, {
    fields: [couponCategories.couponId],
    references: [coupons.id],
  }),
  category: one(categories, {
    fields: [couponCategories.categoryId],
    references: [categories.id],
  }),
}))

// ── coupon_products ──
export const couponProducts = pgTable('coupon_products', {
  couponId: integer('coupon_id').notNull().references(() => coupons.id, { onDelete: 'cascade' }),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
}, (table) => [
  uniqueIndex('coupon_products_pk').on(table.couponId, table.productId),
])

export const couponProductsRelations = relations(couponProducts, ({ one }) => ({
  coupon: one(coupons, {
    fields: [couponProducts.couponId],
    references: [coupons.id],
  }),
  product: one(products, {
    fields: [couponProducts.productId],
    references: [products.id],
  }),
}))

// ── coupon_history ──
export const couponHistory = pgTable('coupon_history', {
  id: serial('id').primaryKey(),
  couponId: integer('coupon_id').notNull().references(() => coupons.id),
  orderId: integer('order_id').notNull().references(() => orders.id),
  customerId: integer('customer_id').notNull().references(() => customers.id),
  amount: decimal('amount', { precision: 15, scale: 4 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('coupon_history_coupon_id_idx').on(table.couponId),
  index('coupon_history_order_id_idx').on(table.orderId),
])

export const couponHistoryRelations = relations(couponHistory, ({ one }) => ({
  coupon: one(coupons, {
    fields: [couponHistory.couponId],
    references: [coupons.id],
  }),
  order: one(orders, {
    fields: [couponHistory.orderId],
    references: [orders.id],
  }),
  customer: one(customers, {
    fields: [couponHistory.customerId],
    references: [customers.id],
  }),
}))
