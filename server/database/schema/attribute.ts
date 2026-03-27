import { pgTable, serial, varchar, integer, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { languages } from './localisation'

// ── attribute_groups ──
export const attributeGroups = pgTable('attribute_groups', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('attribute_groups_tenant_id_idx').on(table.tenantId),
])

export const attributeGroupsRelations = relations(attributeGroups, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [attributeGroups.tenantId],
    references: [tenants.id],
  }),
  descriptions: many(attributeGroupDescriptions),
  attributes: many(attributes),
}))

// ── attribute_group_descriptions ──
export const attributeGroupDescriptions = pgTable('attribute_group_descriptions', {
  id: serial('id').primaryKey(),
  attributeGroupId: integer('attribute_group_id').notNull().references(() => attributeGroups.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 255 }).notNull(),
}, (table) => [
  uniqueIndex('attr_group_desc_group_lang_idx').on(table.attributeGroupId, table.languageId),
])

export const attributeGroupDescriptionsRelations = relations(attributeGroupDescriptions, ({ one }) => ({
  attributeGroup: one(attributeGroups, {
    fields: [attributeGroupDescriptions.attributeGroupId],
    references: [attributeGroups.id],
  }),
  language: one(languages, {
    fields: [attributeGroupDescriptions.languageId],
    references: [languages.id],
  }),
}))

// ── attributes ──
export const attributes = pgTable('attributes', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  attributeGroupId: integer('attribute_group_id').notNull().references(() => attributeGroups.id),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('attributes_tenant_id_idx').on(table.tenantId),
  index('attributes_group_id_idx').on(table.attributeGroupId),
])

export const attributesRelations = relations(attributes, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [attributes.tenantId],
    references: [tenants.id],
  }),
  attributeGroup: one(attributeGroups, {
    fields: [attributes.attributeGroupId],
    references: [attributeGroups.id],
  }),
  descriptions: many(attributeDescriptions),
}))

// ── attribute_descriptions ──
export const attributeDescriptions = pgTable('attribute_descriptions', {
  id: serial('id').primaryKey(),
  attributeId: integer('attribute_id').notNull().references(() => attributes.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 255 }).notNull(),
}, (table) => [
  uniqueIndex('attr_desc_attr_lang_idx').on(table.attributeId, table.languageId),
])

export const attributeDescriptionsRelations = relations(attributeDescriptions, ({ one }) => ({
  attribute: one(attributes, {
    fields: [attributeDescriptions.attributeId],
    references: [attributes.id],
  }),
  language: one(languages, {
    fields: [attributeDescriptions.languageId],
    references: [languages.id],
  }),
}))
