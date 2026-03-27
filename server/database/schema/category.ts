import { pgTable, serial, varchar, boolean, timestamp, integer, text, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { languages } from './localisation'

// ── categories ──
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  parentId: integer('parent_id'),
  image: varchar('image', { length: 500 }),
  sortOrder: integer('sort_order').default(0),
  status: boolean('status').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('categories_tenant_id_idx').on(table.tenantId),
  index('categories_parent_id_idx').on(table.parentId),
  index('categories_status_idx').on(table.status),
])

export const categoriesRelations = relations(categories, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [categories.tenantId],
    references: [tenants.id],
  }),
  parent: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: 'parentChild',
  }),
  children: many(categories, { relationName: 'parentChild' }),
  descriptions: many(categoryDescriptions),
  paths: many(categoryPaths),
}))

// ── category_descriptions ──
export const categoryDescriptions = pgTable('category_descriptions', {
  id: serial('id').primaryKey(),
  categoryId: integer('category_id').notNull().references(() => categories.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  metaTitle: varchar('meta_title', { length: 255 }),
  metaDescription: text('meta_description'),
  metaKeyword: varchar('meta_keyword', { length: 255 }),
  slug: varchar('slug', { length: 255 }),
}, (table) => [
  uniqueIndex('category_desc_cat_lang_idx').on(table.categoryId, table.languageId),
  index('category_desc_slug_idx').on(table.slug),
])

export const categoryDescriptionsRelations = relations(categoryDescriptions, ({ one }) => ({
  category: one(categories, {
    fields: [categoryDescriptions.categoryId],
    references: [categories.id],
  }),
  language: one(languages, {
    fields: [categoryDescriptions.languageId],
    references: [languages.id],
  }),
}))

// ── category_paths (closure table for nested sets) ──
export const categoryPaths = pgTable('category_paths', {
  categoryId: integer('category_id').notNull().references(() => categories.id, { onDelete: 'cascade' }),
  pathId: integer('path_id').notNull().references(() => categories.id),
  level: integer('level').notNull(),
}, (table) => [
  uniqueIndex('category_paths_pk').on(table.categoryId, table.pathId),
])

export const categoryPathsRelations = relations(categoryPaths, ({ one }) => ({
  category: one(categories, {
    fields: [categoryPaths.categoryId],
    references: [categories.id],
    relationName: 'categoryPath',
  }),
  pathCategory: one(categories, {
    fields: [categoryPaths.pathId],
    references: [categories.id],
    relationName: 'pathCategory',
  }),
}))
