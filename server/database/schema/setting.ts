import { pgTable, serial, varchar, boolean, integer, text, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'

// ── settings (key-value per tenant) ──
export const settings = pgTable('settings', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  group: varchar('group', { length: 100 }).notNull(),
  key: varchar('key', { length: 255 }).notNull(),
  value: text('value'),
  serialized: boolean('serialized').default(false),
}, (table) => [
  uniqueIndex('settings_tenant_group_key_idx').on(table.tenantId, table.group, table.key),
])

export const settingsRelations = relations(settings, ({ one }) => ({
  tenant: one(tenants, {
    fields: [settings.tenantId],
    references: [tenants.id],
  }),
}))
