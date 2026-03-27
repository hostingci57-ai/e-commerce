import { pgTable, serial, varchar, boolean, timestamp, integer, text, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { countries, zones } from './localisation'
import { products } from './product'

// ── customer_groups ──
export const customerGroups = pgTable('customer_groups', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('customer_groups_tenant_id_idx').on(table.tenantId),
])

export const customerGroupsRelations = relations(customerGroups, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [customerGroups.tenantId],
    references: [tenants.id],
  }),
  customers: many(customers),
}))

// ── customers ──
export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  customerGroupId: integer('customer_group_id').references(() => customerGroups.id),
  email: varchar('email', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  status: boolean('status').default(true),
  emailVerified: boolean('email_verified').default(false),
  newsletter: boolean('newsletter').default(false),
  ip: varchar('ip', { length: 45 }),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  uniqueIndex('customers_tenant_email_idx').on(table.tenantId, table.email),
  index('customers_tenant_id_idx').on(table.tenantId),
  index('customers_group_id_idx').on(table.customerGroupId),
])

export const customersRelations = relations(customers, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [customers.tenantId],
    references: [tenants.id],
  }),
  customerGroup: one(customerGroups, {
    fields: [customers.customerGroupId],
    references: [customerGroups.id],
  }),
  addresses: many(customerAddresses),
  wishlist: many(customerWishlist),
}))

// ── customer_addresses ──
export const customerAddresses = pgTable('customer_addresses', {
  id: serial('id').primaryKey(),
  customerId: integer('customer_id').notNull().references(() => customers.id),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  company: varchar('company', { length: 255 }),
  address1: varchar('address_1', { length: 255 }).notNull(),
  address2: varchar('address_2', { length: 255 }),
  city: varchar('city', { length: 100 }).notNull(),
  postcode: varchar('postcode', { length: 20 }),
  countryId: integer('country_id').references(() => countries.id),
  zoneId: integer('zone_id').references(() => zones.id),
  isDefault: boolean('is_default').default(false),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('customer_addresses_customer_id_idx').on(table.customerId),
  index('customer_addresses_tenant_id_idx').on(table.tenantId),
])

export const customerAddressesRelations = relations(customerAddresses, ({ one }) => ({
  customer: one(customers, {
    fields: [customerAddresses.customerId],
    references: [customers.id],
  }),
  tenant: one(tenants, {
    fields: [customerAddresses.tenantId],
    references: [tenants.id],
  }),
  country: one(countries, {
    fields: [customerAddresses.countryId],
    references: [countries.id],
  }),
  zone: one(zones, {
    fields: [customerAddresses.zoneId],
    references: [zones.id],
  }),
}))

// ── customer_wishlist ──
export const customerWishlist = pgTable('customer_wishlist', {
  id: serial('id').primaryKey(),
  customerId: integer('customer_id').notNull().references(() => customers.id),
  productId: integer('product_id').notNull().references(() => products.id),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  uniqueIndex('customer_wishlist_customer_product_idx').on(table.customerId, table.productId),
  index('customer_wishlist_tenant_id_idx').on(table.tenantId),
])

export const customerWishlistRelations = relations(customerWishlist, ({ one }) => ({
  customer: one(customers, {
    fields: [customerWishlist.customerId],
    references: [customers.id],
  }),
  product: one(products, {
    fields: [customerWishlist.productId],
    references: [products.id],
  }),
  tenant: one(tenants, {
    fields: [customerWishlist.tenantId],
    references: [tenants.id],
  }),
}))
