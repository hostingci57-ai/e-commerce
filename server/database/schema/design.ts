import { pgTable, serial, varchar, boolean, integer, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { languages } from './localisation'

// ── banners ──
export const banners = pgTable('banners', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  name: varchar('name', { length: 255 }).notNull(),
  status: boolean('status').default(true),
}, (table) => [
  index('banners_tenant_id_idx').on(table.tenantId),
])

export const bannersRelations = relations(banners, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [banners.tenantId],
    references: [tenants.id],
  }),
  images: many(bannerImages),
}))

// ── banner_images ──
export const bannerImages = pgTable('banner_images', {
  id: serial('id').primaryKey(),
  bannerId: integer('banner_id').notNull().references(() => banners.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  title: varchar('title', { length: 255 }),
  link: varchar('link', { length: 500 }),
  image: varchar('image', { length: 500 }).notNull(),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('banner_images_banner_id_idx').on(table.bannerId),
])

export const bannerImagesRelations = relations(bannerImages, ({ one }) => ({
  banner: one(banners, {
    fields: [bannerImages.bannerId],
    references: [banners.id],
  }),
  language: one(languages, {
    fields: [bannerImages.languageId],
    references: [languages.id],
  }),
}))

// ── seo_urls ──
export const seoUrls = pgTable('seo_urls', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  languageId: integer('language_id').notNull().references(() => languages.id),
  entityType: varchar('entity_type', { length: 50 }).notNull(),
  entityId: integer('entity_id').notNull(),
  keyword: varchar('keyword', { length: 255 }).notNull(),
}, (table) => [
  uniqueIndex('seo_urls_tenant_keyword_idx').on(table.tenantId, table.keyword),
  index('seo_urls_entity_idx').on(table.entityType, table.entityId),
])

export const seoUrlsRelations = relations(seoUrls, ({ one }) => ({
  tenant: one(tenants, {
    fields: [seoUrls.tenantId],
    references: [tenants.id],
  }),
  language: one(languages, {
    fields: [seoUrls.languageId],
    references: [languages.id],
  }),
}))
