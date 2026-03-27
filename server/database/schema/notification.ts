import { pgTable, serial, varchar, boolean, timestamp, integer, text, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { users } from './user'

// ── notifications ──
export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id),
  userId: integer('user_id').references(() => users.id),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message'),
  type: varchar('type', { length: 50 }).default('info'),
  read: boolean('read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('notifications_tenant_id_idx').on(table.tenantId),
  index('notifications_user_id_idx').on(table.userId),
  index('notifications_read_idx').on(table.read),
])

export const notificationsRelations = relations(notifications, ({ one }) => ({
  tenant: one(tenants, {
    fields: [notifications.tenantId],
    references: [tenants.id],
  }),
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}))
