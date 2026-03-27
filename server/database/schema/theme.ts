import { pgTable, serial, varchar, boolean, integer, text, timestamp, jsonb, uniqueIndex, index } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'

// ── Theme Config Types ──
export interface ThemeColorsConfig {
  primary: string
  secondary: string
  accent: string
  background: string
  surface: string
  text: string
}

export interface ThemeTypographyConfig {
  headingFont: string
  bodyFont: string
  fontSize: string
}

export interface ThemeLayoutConfig {
  headerStyle: 'standard' | 'centered' | 'minimal' | 'mega'
  footerStyle: 'standard' | 'minimal' | 'columns' | 'dark'
  productCardStyle: 'standard' | 'overlay' | 'minimal' | 'bordered'
  categoryStyle: 'grid' | 'list' | 'sidebar'
  homepageLayout: 'hero' | 'slider' | 'grid' | 'minimal'
}

export interface ThemeComponentsConfig {
  roundedCorners: 'none' | 'sm' | 'md' | 'lg' | 'full'
  buttonStyle: 'solid' | 'outline' | 'ghost'
  cardShadow: 'none' | 'sm' | 'md' | 'lg'
}

export interface ThemeConfig {
  colors: ThemeColorsConfig
  typography: ThemeTypographyConfig
  layout: ThemeLayoutConfig
  components: ThemeComponentsConfig
  custom_css: string
}

// ── themes (global — no tenant_id) ──
export const themes = pgTable('themes', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 100 }).unique().notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  version: varchar('version', { length: 20 }).default('1.0.0'),
  previewImage: varchar('preview_image', { length: 500 }),
  isDefault: boolean('is_default').default(false),
  config: jsonb('config').$type<ThemeConfig>().notNull(),
  status: boolean('status').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  uniqueIndex('themes_slug_idx').on(table.slug),
])

export const themesRelations = relations(themes, ({ many }) => ({
  tenantThemes: many(tenantThemes),
}))

// ── tenant_themes (which tenant uses which theme) ──
export const tenantThemes = pgTable('tenant_themes', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id, { onDelete: 'cascade' }),
  themeId: integer('theme_id').notNull().references(() => themes.id),
  customizations: jsonb('customizations').$type<Partial<ThemeConfig>>(),
  customCss: text('custom_css'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  uniqueIndex('tenant_themes_tenant_id_idx').on(table.tenantId),
  index('tenant_themes_theme_id_idx').on(table.themeId),
])

export const tenantThemesRelations = relations(tenantThemes, ({ one }) => ({
  tenant: one(tenants, {
    fields: [tenantThemes.tenantId],
    references: [tenants.id],
  }),
  theme: one(themes, {
    fields: [tenantThemes.themeId],
    references: [themes.id],
  }),
}))
