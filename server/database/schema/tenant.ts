import { pgTable, serial, varchar, boolean, timestamp, integer, text, uniqueIndex, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ── tenants ──
export const tenants = pgTable('tenants', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  logo: varchar('logo', { length: 500 }),
  favicon: varchar('favicon', { length: 500 }),
  status: boolean('status').default(true),
  plan: varchar('plan', { length: 50 }).default('basic'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('tenants_slug_idx').on(table.slug),
])

export const tenantsRelations = relations(tenants, ({ many }) => ({
  domains: many(tenantDomains),
  settings: many(tenantSettings),
  languages: many(tenantLanguages),
  currencies: many(tenantCurrencies),
}))

// ── tenant_domains ──
export const tenantDomains = pgTable('tenant_domains', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  domain: varchar('domain', { length: 255 }).unique().notNull(),
  isPrimary: boolean('is_primary').default(false),
  sslEnabled: boolean('ssl_enabled').default(false),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('tenant_domains_domain_idx').on(table.domain),
  index('tenant_domains_tenant_id_idx').on(table.tenantId),
])

export const tenantDomainsRelations = relations(tenantDomains, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantDomains.tenantId],
    references: [tenants.id],
  }),
}))

// ── tenant_settings ──
export const tenantSettings = pgTable('tenant_settings', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  key: varchar('key', { length: 255 }).notNull(),
  value: text('value'),
  group: varchar('group', { length: 100 }).default('general'),
}, (table) => [
  uniqueIndex('tenant_settings_tenant_key_idx').on(table.tenantId, table.key),
])

export const tenantSettingsRelations = relations(tenantSettings, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantSettings.tenantId],
    references: [tenants.id],
  }),
}))

// ── tenant_languages (bridge) ──
import { languages } from './localisation'

export const tenantLanguages = pgTable('tenant_languages', {
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  languageId: integer('language_id').notNull().references(() => languages.id),
  isDefault: boolean('is_default').default(false),
}, (table) => [
  uniqueIndex('tenant_languages_pk').on(table.tenantId, table.languageId),
])

export const tenantLanguagesRelations = relations(tenantLanguages, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantLanguages.tenantId],
    references: [tenants.id],
  }),
  language: one(languages, {
    fields: [tenantLanguages.languageId],
    references: [languages.id],
  }),
}))

// ── tenant_currencies (bridge) ──
import { currencies } from './localisation'

export const tenantCurrencies = pgTable('tenant_currencies', {
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  currencyId: integer('currency_id').notNull().references(() => currencies.id),
  isDefault: boolean('is_default').default(false),
}, (table) => [
  uniqueIndex('tenant_currencies_pk').on(table.tenantId, table.currencyId),
])

export const tenantCurrenciesRelations = relations(tenantCurrencies, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantCurrencies.tenantId],
    references: [tenants.id],
  }),
  currency: one(currencies, {
    fields: [tenantCurrencies.currencyId],
    references: [currencies.id],
  }),
}))
