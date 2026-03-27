import { pgTable, serial, varchar, integer, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { languages } from './localisation'

// ── options ──
export const options = pgTable('options', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  type: varchar('type', { length: 50 }).notNull(),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('options_tenant_id_idx').on(table.tenantId),
])

export const optionsRelations = relations(options, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [options.tenantId],
    references: [tenants.id],
  }),
  descriptions: many(optionDescriptions),
  values: many(optionValues),
}))

// ── option_descriptions ──
export const optionDescriptions = pgTable('option_descriptions', {
  id: serial('id').primaryKey(),
  optionId: integer('option_id').notNull().references(() => options.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 255 }).notNull(),
}, (table) => [
  uniqueIndex('option_desc_option_lang_idx').on(table.optionId, table.languageId),
])

export const optionDescriptionsRelations = relations(optionDescriptions, ({ one }) => ({
  option: one(options, {
    fields: [optionDescriptions.optionId],
    references: [options.id],
  }),
  language: one(languages, {
    fields: [optionDescriptions.languageId],
    references: [languages.id],
  }),
}))

// ── option_values ──
export const optionValues = pgTable('option_values', {
  id: serial('id').primaryKey(),
  optionId: integer('option_id').notNull().references(() => options.id, { onDelete: 'cascade' }),
  image: varchar('image', { length: 500 }),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('option_values_option_id_idx').on(table.optionId),
])

export const optionValuesRelations = relations(optionValues, ({ one, many }) => ({
  option: one(options, {
    fields: [optionValues.optionId],
    references: [options.id],
  }),
  descriptions: many(optionValueDescriptions),
}))

// ── option_value_descriptions ──
export const optionValueDescriptions = pgTable('option_value_descriptions', {
  id: serial('id').primaryKey(),
  optionValueId: integer('option_value_id').notNull().references(() => optionValues.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 255 }).notNull(),
}, (table) => [
  uniqueIndex('option_val_desc_val_lang_idx').on(table.optionValueId, table.languageId),
])

export const optionValueDescriptionsRelations = relations(optionValueDescriptions, ({ one }) => ({
  optionValue: one(optionValues, {
    fields: [optionValueDescriptions.optionValueId],
    references: [optionValues.id],
  }),
  language: one(languages, {
    fields: [optionValueDescriptions.languageId],
    references: [languages.id],
  }),
}))
