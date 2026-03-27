import { pgTable, serial, varchar, boolean, timestamp, integer, text, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { products } from './product'
import { customers } from './customer'

// ── reviews ──
export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  productId: integer('product_id').notNull().references(() => products.id),
  customerId: integer('customer_id').references(() => customers.id),
  author: varchar('author', { length: 100 }).notNull(),
  text: text('text').notNull(),
  rating: integer('rating').notNull(),
  status: boolean('status').default(false),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('reviews_tenant_id_idx').on(table.tenantId),
  index('reviews_product_id_idx').on(table.productId),
  index('reviews_status_idx').on(table.status),
])

export const reviewsRelations = relations(reviews, ({ one }) => ({
  tenant: one(tenants, {
    fields: [reviews.tenantId],
    references: [tenants.id],
  }),
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  customer: one(customers, {
    fields: [reviews.customerId],
    references: [customers.id],
  }),
}))
