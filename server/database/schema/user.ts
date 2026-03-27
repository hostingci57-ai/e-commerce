import { pgTable, serial, varchar, boolean, timestamp, integer, jsonb, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'

// ── user_groups ──
export const userGroups = pgTable('user_groups', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id),
  name: varchar('name', { length: 100 }).notNull(),
  permissions: jsonb('permissions').default({}),
}, (table) => [
  index('user_groups_tenant_id_idx').on(table.tenantId),
])

export const userGroupsRelations = relations(userGroups, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [userGroups.tenantId],
    references: [tenants.id],
  }),
  users: many(users),
}))

// ── users ──
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id),
  userGroupId: integer('user_group_id').notNull().references(() => userGroups.id),
  username: varchar('username', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  firstName: varchar('first_name', { length: 100 }),
  lastName: varchar('last_name', { length: 100 }),
  avatar: varchar('avatar', { length: 500 }),
  isSuperAdmin: boolean('is_super_admin').default(false),
  status: boolean('status').default(true),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('users_email_idx').on(table.email),
  uniqueIndex('users_tenant_email_idx').on(table.tenantId, table.email),
])

export const usersRelations = relations(users, ({ one }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
  userGroup: one(userGroups, {
    fields: [users.userGroupId],
    references: [userGroups.id],
  }),
}))
