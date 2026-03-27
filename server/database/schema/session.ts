import { pgTable, varchar, integer, timestamp, jsonb, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { users } from './user'
import { customers } from './customer'
import { tenants } from './tenant'

// ── sessions ──
export const sessions = pgTable('sessions', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: integer('user_id').references(() => users.id),
  customerId: integer('customer_id').references(() => customers.id),
  tenantId: integer('tenant_id').references(() => tenants.id),
  data: jsonb('data').default({}),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('sessions_user_id_idx').on(table.userId),
  index('sessions_customer_id_idx').on(table.customerId),
  index('sessions_expires_at_idx').on(table.expiresAt),
])

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
  customer: one(customers, {
    fields: [sessions.customerId],
    references: [customers.id],
  }),
  tenant: one(tenants, {
    fields: [sessions.tenantId],
    references: [tenants.id],
  }),
}))
