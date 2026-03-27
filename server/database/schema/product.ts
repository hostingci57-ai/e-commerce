import { pgTable, serial, varchar, boolean, timestamp, integer, text, decimal, date, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { tenants } from './tenant'
import { manufacturers } from './manufacturer'
import { languages } from './localisation'
import { taxClasses } from './localisation'
import { categories } from './category'
import { options, optionValues } from './option'
import { attributes } from './attribute'
import { customerGroups } from './customer'
import { filters } from './filter'

// ── products ──
export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').notNull().references(() => tenants.id),
  manufacturerId: integer('manufacturer_id').references(() => manufacturers.id),
  model: varchar('model', { length: 100 }),
  sku: varchar('sku', { length: 100 }),
  upc: varchar('upc', { length: 50 }),
  ean: varchar('ean', { length: 50 }),
  price: decimal('price', { precision: 15, scale: 4 }).notNull().default('0'),
  cost: decimal('cost', { precision: 15, scale: 4 }).default('0'),
  quantity: integer('quantity').default(0),
  stockStatusId: integer('stock_status_id').default(0),
  image: varchar('image', { length: 500 }),
  shipping: boolean('shipping').default(true),
  weight: decimal('weight', { precision: 10, scale: 4 }).default('0'),
  weightClassId: integer('weight_class_id'),
  length: decimal('length', { precision: 10, scale: 4 }).default('0'),
  width: decimal('width', { precision: 10, scale: 4 }).default('0'),
  height: decimal('height', { precision: 10, scale: 4 }).default('0'),
  lengthClassId: integer('length_class_id'),
  taxClassId: integer('tax_class_id').references(() => taxClasses.id),
  minimum: integer('minimum').default(1),
  sortOrder: integer('sort_order').default(0),
  status: boolean('status').default(true),
  viewed: integer('viewed').default(0),
  dateAvailable: date('date_available'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
}, (table) => [
  index('products_tenant_id_idx').on(table.tenantId),
  index('products_sku_idx').on(table.sku),
  index('products_status_idx').on(table.status),
  index('products_manufacturer_id_idx').on(table.manufacturerId),
  index('products_price_idx').on(table.price),
])

export const productsRelations = relations(products, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [products.tenantId],
    references: [tenants.id],
  }),
  manufacturer: one(manufacturers, {
    fields: [products.manufacturerId],
    references: [manufacturers.id],
  }),
  taxClass: one(taxClasses, {
    fields: [products.taxClassId],
    references: [taxClasses.id],
  }),
  descriptions: many(productDescriptions),
  images: many(productImages),
  options: many(productOptions),
  attributes: many(productAttributes),
  discounts: many(productDiscounts),
  specials: many(productSpecials),
  toCategories: many(productToCategories),
  filters: many(productFilters),
}))

// ── product_descriptions ──
export const productDescriptions = pgTable('product_descriptions', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  languageId: integer('language_id').notNull().references(() => languages.id),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  metaTitle: varchar('meta_title', { length: 255 }),
  metaDescription: text('meta_description'),
  metaKeyword: varchar('meta_keyword', { length: 255 }),
  tag: text('tag'),
  slug: varchar('slug', { length: 255 }),
}, (table) => [
  uniqueIndex('product_desc_product_lang_idx').on(table.productId, table.languageId),
  index('product_desc_slug_idx').on(table.slug),
  index('product_desc_name_idx').on(table.name),
])

export const productDescriptionsRelations = relations(productDescriptions, ({ one }) => ({
  product: one(products, {
    fields: [productDescriptions.productId],
    references: [products.id],
  }),
  language: one(languages, {
    fields: [productDescriptions.languageId],
    references: [languages.id],
  }),
}))

// ── product_images ──
export const productImages = pgTable('product_images', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  image: varchar('image', { length: 500 }).notNull(),
  sortOrder: integer('sort_order').default(0),
}, (table) => [
  index('product_images_product_id_idx').on(table.productId),
])

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}))

// ── product_options ──
export const productOptions = pgTable('product_options', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  optionId: integer('option_id').notNull().references(() => options.id),
  required: boolean('required').default(false),
}, (table) => [
  index('product_options_product_id_idx').on(table.productId),
])

export const productOptionsRelations = relations(productOptions, ({ one, many }) => ({
  product: one(products, {
    fields: [productOptions.productId],
    references: [products.id],
  }),
  option: one(options, {
    fields: [productOptions.optionId],
    references: [options.id],
  }),
  values: many(productOptionValues),
}))

// ── product_option_values ──
export const productOptionValues = pgTable('product_option_values', {
  id: serial('id').primaryKey(),
  productOptionId: integer('product_option_id').notNull().references(() => productOptions.id, { onDelete: 'cascade' }),
  optionValueId: integer('option_value_id').notNull().references(() => optionValues.id),
  quantity: integer('quantity').default(0),
  price: decimal('price', { precision: 15, scale: 4 }).default('0'),
  pricePrefix: varchar('price_prefix', { length: 1 }).default('+'),
  weight: decimal('weight', { precision: 10, scale: 4 }).default('0'),
  weightPrefix: varchar('weight_prefix', { length: 1 }).default('+'),
}, (table) => [
  index('product_option_values_po_id_idx').on(table.productOptionId),
])

export const productOptionValuesRelations = relations(productOptionValues, ({ one }) => ({
  productOption: one(productOptions, {
    fields: [productOptionValues.productOptionId],
    references: [productOptions.id],
  }),
  optionValue: one(optionValues, {
    fields: [productOptionValues.optionValueId],
    references: [optionValues.id],
  }),
}))

// ── product_attributes ──
export const productAttributes = pgTable('product_attributes', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  attributeId: integer('attribute_id').notNull().references(() => attributes.id),
  languageId: integer('language_id').notNull().references(() => languages.id),
  text: text('text').notNull(),
}, (table) => [
  uniqueIndex('product_attr_product_attr_lang_idx').on(table.productId, table.attributeId, table.languageId),
])

export const productAttributesRelations = relations(productAttributes, ({ one }) => ({
  product: one(products, {
    fields: [productAttributes.productId],
    references: [products.id],
  }),
  attribute: one(attributes, {
    fields: [productAttributes.attributeId],
    references: [attributes.id],
  }),
  language: one(languages, {
    fields: [productAttributes.languageId],
    references: [languages.id],
  }),
}))

// ── product_discounts ──
export const productDiscounts = pgTable('product_discounts', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  customerGroupId: integer('customer_group_id').references(() => customerGroups.id),
  quantity: integer('quantity').default(1),
  priority: integer('priority').default(0),
  price: decimal('price', { precision: 15, scale: 4 }).notNull(),
  dateStart: date('date_start'),
  dateEnd: date('date_end'),
}, (table) => [
  index('product_discounts_product_id_idx').on(table.productId),
])

export const productDiscountsRelations = relations(productDiscounts, ({ one }) => ({
  product: one(products, {
    fields: [productDiscounts.productId],
    references: [products.id],
  }),
  customerGroup: one(customerGroups, {
    fields: [productDiscounts.customerGroupId],
    references: [customerGroups.id],
  }),
}))

// ── product_specials ──
export const productSpecials = pgTable('product_specials', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  customerGroupId: integer('customer_group_id').references(() => customerGroups.id),
  priority: integer('priority').default(0),
  price: decimal('price', { precision: 15, scale: 4 }).notNull(),
  dateStart: date('date_start'),
  dateEnd: date('date_end'),
}, (table) => [
  index('product_specials_product_id_idx').on(table.productId),
])

export const productSpecialsRelations = relations(productSpecials, ({ one }) => ({
  product: one(products, {
    fields: [productSpecials.productId],
    references: [products.id],
  }),
  customerGroup: one(customerGroups, {
    fields: [productSpecials.customerGroupId],
    references: [customerGroups.id],
  }),
}))

// ── product_to_categories ──
export const productToCategories = pgTable('product_to_categories', {
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  categoryId: integer('category_id').notNull().references(() => categories.id, { onDelete: 'cascade' }),
}, (table) => [
  uniqueIndex('product_to_categories_pk').on(table.productId, table.categoryId),
])

export const productToCategoriesRelations = relations(productToCategories, ({ one }) => ({
  product: one(products, {
    fields: [productToCategories.productId],
    references: [products.id],
  }),
  category: one(categories, {
    fields: [productToCategories.categoryId],
    references: [categories.id],
  }),
}))

// ── product_filters ──
export const productFilters = pgTable('product_filters', {
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  filterId: integer('filter_id').notNull().references(() => filters.id, { onDelete: 'cascade' }),
}, (table) => [
  uniqueIndex('product_filters_pk').on(table.productId, table.filterId),
])

export const productFiltersRelations = relations(productFilters, ({ one }) => ({
  product: one(products, {
    fields: [productFilters.productId],
    references: [products.id],
  }),
  filter: one(filters, {
    fields: [productFilters.filterId],
    references: [filters.id],
  }),
}))
