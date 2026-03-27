import { pgTable, serial, varchar, integer, text, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { languages } from './localisation'

// ── translations (key-value per language, optionally per tenant) ──
export const translations = pgTable('translations', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id),
  languageId: integer('language_id').notNull().references(() => languages.id),
  key: varchar('key', { length: 500 }).notNull(),
  value: text('value').notNull(),
}, (table) => [
  uniqueIndex('translations_tenant_lang_key_idx').on(table.tenantId, table.languageId, table.key),
  index('translations_language_id_idx').on(table.languageId),
])

export const translationsRelations = relations(translations, ({ one }) => ({
  tenant: one(tenants, {
    fields: [translations.tenantId],
    references: [tenants.id],
  }),
  language: one(languages, {
    fields: [translations.languageId],
    references: [languages.id],
  }),
}))
