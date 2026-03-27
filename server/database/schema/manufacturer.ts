import { pgTable, serial, varchar, boolean, integer, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'

// ── manufacturers ──
export const manufacturers = pgTable('manufacturers', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  name: varchar('name', { length: 255 }).notNull(),
  image: varchar('image', { length: 500 }),
  sortOrder: integer('sort_order').default(0),
  status: boolean('status').default(true),
}, (table) => [
  index('manufacturers_tenant_id_idx').on(table.tenantId),
])

export const manufacturersRelations = relations(manufacturers, ({ one }) => ({
  tenant: one(tenants, {
    fields: [manufacturers.tenantId],
    references: [tenants.id],
  }),
}))
