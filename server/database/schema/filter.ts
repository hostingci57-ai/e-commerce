import { pgTable, serial, varchar, integer, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { languages } from './localisation'

// ── filter_groups ──
export const filterGroups = pgTable('filter_groups', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('filter_groups_tenant_id_idx').on(table.tenantId),
])

export const filterGroupsRelations = relations(filterGroups, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [filterGroups.tenantId],
    references: [tenants.id],
  }),
  descriptions: many(filterGroupDescriptions),
  filters: many(filters),
}))

// ── filter_group_descriptions ──
export const filterGroupDescriptions = pgTable('filter_group_descriptions', {
  id: serial('id').primaryKey(),
  filterGroupId: integer('filter_group_id').notNull().references(() => filterGroups.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 255 }).notNull(),
}, (table) => [
  uniqueIndex('filter_group_desc_group_lang_idx').on(table.filterGroupId, table.languageId),
])

export const filterGroupDescriptionsRelations = relations(filterGroupDescriptions, ({ one }) => ({
  filterGroup: one(filterGroups, {
    fields: [filterGroupDescriptions.filterGroupId],
    references: [filterGroups.id],
  }),
  language: one(languages, {
    fields: [filterGroupDescriptions.languageId],
    references: [languages.id],
  }),
}))

// ── filters ──
export const filters = pgTable('filters', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  filterGroupId: integer('filter_group_id').notNull().references(() => filterGroups.id),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('filters_tenant_id_idx').on(table.tenantId),
  index('filters_group_id_idx').on(table.filterGroupId),
])

export const filtersRelations = relations(filters, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [filters.tenantId],
    references: [tenants.id],
  }),
  filterGroup: one(filterGroups, {
    fields: [filters.filterGroupId],
    references: [filterGroups.id],
  }),
  descriptions: many(filterDescriptions),
}))

// ── filter_descriptions ──
export const filterDescriptions = pgTable('filter_descriptions', {
  id: serial('id').primaryKey(),
  filterId: integer('filter_id').notNull().references(() => filters.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 255 }).notNull(),
}, (table) => [
  uniqueIndex('filter_desc_filter_lang_idx').on(table.filterId, table.languageId),
])

export const filterDescriptionsRelations = relations(filterDescriptions, ({ one }) => ({
  filter: one(filters, {
    fields: [filterDescriptions.filterId],
    references: [filters.id],
  }),
  language: one(languages, {
    fields: [filterDescriptions.languageId],
    references: [languages.id],
  }),
}))
