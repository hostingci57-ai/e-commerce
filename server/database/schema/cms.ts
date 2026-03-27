import { pgTable, serial, varchar, boolean, timestamp, integer, text, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { languages } from './localisation'

// ── pages ──
export const pages = pgTable('pages', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  sortOrder: integer('sort_order').default(0),
  status: boolean('status').default(true),
}, (table) => [
  index('pages_tenant_id_idx').on(table.tenantId),
])

export const pagesRelations = relations(pages, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [pages.tenantId],
    references: [tenants.id],
  }),
  descriptions: many(pageDescriptions),
}))

// ── page_descriptions ──
export const pageDescriptions = pgTable('page_descriptions', {
  id: serial('id').primaryKey(),
  pageId: integer('page_id').notNull().references(() => pages.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content'),
  metaTitle: varchar('meta_title', { length: 255 }),
  metaDescription: text('meta_description'),
  slug: varchar('slug', { length: 255 }),
}, (table) => [
  uniqueIndex('page_desc_page_lang_idx').on(table.pageId, table.languageId),
  index('page_desc_slug_idx').on(table.slug),
])

export const pageDescriptionsRelations = relations(pageDescriptions, ({ one }) => ({
  page: one(pages, {
    fields: [pageDescriptions.pageId],
    references: [pages.id],
  }),
  language: one(languages, {
    fields: [pageDescriptions.languageId],
    references: [languages.id],
  }),
}))

// ── topics ──
export const topics = pgTable('topics', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  sortOrder: integer('sort_order').default(0),
  status: boolean('status').default(true),
}, (table) => [
  index('topics_tenant_id_idx').on(table.tenantId),
])

export const topicsRelations = relations(topics, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [topics.tenantId],
    references: [tenants.id],
  }),
  descriptions: many(topicDescriptions),
  articles: many(articles),
}))

// ── topic_descriptions ──
export const topicDescriptions = pgTable('topic_descriptions', {
  id: serial('id').primaryKey(),
  topicId: integer('topic_id').notNull().references(() => topics.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }),
}, (table) => [
  uniqueIndex('topic_desc_topic_lang_idx').on(table.topicId, table.languageId),
])

export const topicDescriptionsRelations = relations(topicDescriptions, ({ one }) => ({
  topic: one(topics, {
    fields: [topicDescriptions.topicId],
    references: [topics.id],
  }),
  language: one(languages, {
    fields: [topicDescriptions.languageId],
    references: [languages.id],
  }),
}))

// ── articles ──
export const articles = pgTable('articles', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  topicId: integer('topic_id').references(() => topics.id),
  image: varchar('image', { length: 500 }),
  sortOrder: integer('sort_order').default(0),
  status: boolean('status').default(true),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => [
  index('articles_tenant_id_idx').on(table.tenantId),
  index('articles_topic_id_idx').on(table.topicId),
])

export const articlesRelations = relations(articles, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [articles.tenantId],
    references: [tenants.id],
  }),
  topic: one(topics, {
    fields: [articles.topicId],
    references: [topics.id],
  }),
  descriptions: many(articleDescriptions),
}))

// ── article_descriptions ──
export const articleDescriptions = pgTable('article_descriptions', {
  id: serial('id').primaryKey(),
  articleId: integer('article_id').notNull().references(() => articles.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  title: varchar('title', { length: 255 }).notNull(),
  content: text('content'),
  metaTitle: varchar('meta_title', { length: 255 }),
  metaDescription: text('meta_description'),
  slug: varchar('slug', { length: 255 }),
}, (table) => [
  uniqueIndex('article_desc_article_lang_idx').on(table.articleId, table.languageId),
  index('article_desc_slug_idx').on(table.slug),
])

export const articleDescriptionsRelations = relations(articleDescriptions, ({ one }) => ({
  article: one(articles, {
    fields: [articleDescriptions.articleId],
    references: [articles.id],
  }),
  language: one(languages, {
    fields: [articleDescriptions.languageId],
    references: [languages.id],
  }),
}))
