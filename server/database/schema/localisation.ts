import { pgTable, serial, varchar, boolean, timestamp, integer, text, decimal, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'

// ── languages (shared — no tenant_id) ──
export const languages = pgTable('languages', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  code: varchar('code', { length: 10 }).unique().notNull(),
  nativeName: varchar('native_name', { length: 100 }),
  locale: varchar('locale', { length: 50 }),
  image: varchar('image', { length: 500 }),
  sortOrder: integer('sort_order').default(0),
  status: boolean('status').default(true),
}, (table) => [
  index('languages_code_idx').on(table.code),
])

export const languagesRelations = relations(languages, ({ }) => ({}))

// ── currencies (shared — no tenant_id) ──
export const currencies = pgTable('currencies', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 100 }).notNull(),
  code: varchar('code', { length: 3 }).unique().notNull(),
  symbolLeft: varchar('symbol_left', { length: 10 }),
  symbolRight: varchar('symbol_right', { length: 10 }),
  decimalPlace: integer('decimal_place').default(2),
  value: decimal('value', { precision: 15, scale: 8 }).default('1'),
  status: boolean('status').default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('currencies_code_idx').on(table.code),
])

export const currenciesRelations = relations(currencies, ({ }) => ({}))

// ── countries (shared — no tenant_id) ──
export const countries = pgTable('countries', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  isoCode2: varchar('iso_code_2', { length: 2 }).notNull(),
  isoCode3: varchar('iso_code_3', { length: 3 }).notNull(),
  addressFormatId: integer('address_format_id'),
  postcodeRequired: boolean('postcode_required').default(false),
  status: boolean('status').default(true),
}, (table) => [
  index('countries_iso_code_2_idx').on(table.isoCode2),
])

export const countriesRelations = relations(countries, ({ many }) => ({
  zones: many(zones),
}))

// ── zones (shared — no tenant_id) ──
export const zones = pgTable('zones', {
  id: serial('id').primaryKey(),
  countryId: integer('country_id').notNull().references(() => countries.id),
  name: varchar('name', { length: 100 }).notNull(),
  code: varchar('code', { length: 20 }),
  status: boolean('status').default(true),
}, (table) => [
  index('zones_country_id_idx').on(table.countryId),
])

export const zonesRelations = relations(zones, ({ one }) => ({
  country: one(countries, {
    fields: [zones.countryId],
    references: [countries.id],
  }),
}))

// ── geo_zones ──
export const geoZones = pgTable('geo_zones', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
}, (table) => [
  index('geo_zones_tenant_id_idx').on(table.tenantId),
])

export const geoZonesRelations = relations(geoZones, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [geoZones.tenantId],
    references: [tenants.id],
  }),
  zoneToGeoZones: many(zoneToGeoZones),
}))

// ── zone_to_geo_zones ──
export const zoneToGeoZones = pgTable('zone_to_geo_zones', {
  id: serial('id').primaryKey(),
  geoZoneId: integer('geo_zone_id').notNull().references(() => geoZones.id),
  countryId: integer('country_id').notNull().references(() => countries.id),
  zoneId: integer('zone_id').references(() => zones.id),
}, (table) => [
  index('zone_to_geo_zones_geo_zone_id_idx').on(table.geoZoneId),
])

export const zoneToGeoZonesRelations = relations(zoneToGeoZones, ({ one }) => ({
  geoZone: one(geoZones, {
    fields: [zoneToGeoZones.geoZoneId],
    references: [geoZones.id],
  }),
  country: one(countries, {
    fields: [zoneToGeoZones.countryId],
    references: [countries.id],
  }),
  zone: one(zones, {
    fields: [zoneToGeoZones.zoneId],
    references: [zones.id],
  }),
}))

// ── tax_classes ──
export const taxClasses = pgTable('tax_classes', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id),
  title: varchar('title', { length: 100 }).notNull(),
  description: text('description'),
}, (table) => [
  index('tax_classes_tenant_id_idx').on(table.tenantId),
])

export const taxClassesRelations = relations(taxClasses, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [taxClasses.tenantId],
    references: [tenants.id],
  }),
  rules: many(taxRules),
}))

// ── tax_rates ──
export const taxRates = pgTable('tax_rates', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id),
  geoZoneId: integer('geo_zone_id').notNull().references(() => geoZones.id),
  name: varchar('name', { length: 100 }).notNull(),
  rate: decimal('rate', { precision: 15, scale: 4 }).notNull(),
  type: varchar('type', { length: 1 }).notNull(), // P=percentage, F=fixed
}, (table) => [
  index('tax_rates_tenant_id_idx').on(table.tenantId),
  index('tax_rates_geo_zone_id_idx').on(table.geoZoneId),
])

export const taxRatesRelations = relations(taxRates, ({ one }) => ({
  tenant: one(tenants, {
    fields: [taxRates.tenantId],
    references: [tenants.id],
  }),
  geoZone: one(geoZones, {
    fields: [taxRates.geoZoneId],
    references: [geoZones.id],
  }),
}))

// ── tax_rules ──
export const taxRules = pgTable('tax_rules', {
  id: serial('id').primaryKey(),
  taxClassId: integer('tax_class_id').notNull().references(() => taxClasses.id),
  taxRateId: integer('tax_rate_id').notNull().references(() => taxRates.id),
  based: varchar('based', { length: 20 }).notNull(),
  priority: integer('priority').default(0),
}, (table) => [
  index('tax_rules_tax_class_id_idx').on(table.taxClassId),
])

export const taxRulesRelations = relations(taxRules, ({ one }) => ({
  taxClass: one(taxClasses, {
    fields: [taxRules.taxClassId],
    references: [taxClasses.id],
  }),
  taxRate: one(taxRates, {
    fields: [taxRules.taxRateId],
    references: [taxRates.id],
  }),
}))
