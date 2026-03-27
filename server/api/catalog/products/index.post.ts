import { z } from 'zod'
import {
  products,
  productDescriptions,
  productImages,
  productToCategories,
} from '../../../database/schema'

const descriptionSchema = z.object({
  languageId: z.number().int().positive(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  metaTitle: z.string().max(255).optional(),
  metaDescription: z.string().optional(),
  metaKeyword: z.string().max(255).optional(),
  tag: z.string().optional(),
  slug: z.string().max(255).optional(),
})

const imageSchema = z.object({
  image: z.string().min(1).max(500),
  sortOrder: z.number().int().default(0),
})

const createProductSchema = z.object({
  model: z.string().max(100).optional(),
  sku: z.string().max(100).optional(),
  upc: z.string().max(50).optional(),
  ean: z.string().max(50).optional(),
  price: z.coerce.number().min(0).default(0),
  cost: z.coerce.number().min(0).optional(),
  quantity: z.number().int().default(0),
  image: z.string().max(500).optional(),
  shipping: z.boolean().default(true),
  weight: z.coerce.number().min(0).optional(),
  minimum: z.number().int().min(1).default(1),
  sortOrder: z.number().int().default(0),
  status: z.boolean().default(true),
  manufacturerId: z.number().int().positive().optional(),
  taxClassId: z.number().int().positive().optional(),
  dateAvailable: z.string().optional(),
  descriptions: z.array(descriptionSchema).min(1),
  images: z.array(imageSchema).optional(),
  categoryIds: z.array(z.number().int().positive()).optional(),
})

export default defineEventHandler(async (event) => {
  const { session } = await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createProductSchema)

  const db = useDB()

  // Create product
  const [product] = await db
    .insert(products)
    .values({
      tenantId: tenant.id,
      manufacturerId: body.manufacturerId ?? null,
      model: body.model ?? null,
      sku: body.sku ?? null,
      upc: body.upc ?? null,
      ean: body.ean ?? null,
      price: String(body.price),
      cost: body.cost !== undefined ? String(body.cost) : '0',
      quantity: body.quantity,
      image: body.image ?? null,
      shipping: body.shipping,
      weight: body.weight !== undefined ? String(body.weight) : '0',
      minimum: body.minimum,
      sortOrder: body.sortOrder,
      status: body.status,
      taxClassId: body.taxClassId ?? null,
      dateAvailable: body.dateAvailable ?? null,
    })
    .returning()

  // Insert descriptions
  if (body.descriptions.length > 0) {
    await db.insert(productDescriptions).values(
      body.descriptions.map((d) => ({
        productId: product.id,
        languageId: d.languageId,
        name: d.name,
        description: d.description ?? null,
        metaTitle: d.metaTitle ?? null,
        metaDescription: d.metaDescription ?? null,
        metaKeyword: d.metaKeyword ?? null,
        tag: d.tag ?? null,
        slug: d.slug ?? null,
      })),
    )
  }

  // Insert images
  if (body.images && body.images.length > 0) {
    await db.insert(productImages).values(
      body.images.map((img) => ({
        productId: product.id,
        image: img.image,
        sortOrder: img.sortOrder,
      })),
    )
  }

  // Insert category relations
  if (body.categoryIds && body.categoryIds.length > 0) {
    await db.insert(productToCategories).values(
      body.categoryIds.map((catId) => ({
        productId: product.id,
        categoryId: catId,
      })),
    )
  }

  return apiSuccess(product, 'Product created successfully')
})
