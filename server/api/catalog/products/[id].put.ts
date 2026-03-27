import { eq, and } from 'drizzle-orm'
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

const updateProductSchema = z.object({
  model: z.string().max(100).optional(),
  sku: z.string().max(100).optional(),
  upc: z.string().max(50).optional(),
  ean: z.string().max(50).optional(),
  price: z.coerce.number().min(0).optional(),
  cost: z.coerce.number().min(0).optional(),
  quantity: z.number().int().optional(),
  image: z.string().max(500).nullable().optional(),
  shipping: z.boolean().optional(),
  weight: z.coerce.number().min(0).optional(),
  minimum: z.number().int().min(1).optional(),
  sortOrder: z.number().int().optional(),
  status: z.boolean().optional(),
  manufacturerId: z.number().int().positive().nullable().optional(),
  taxClassId: z.number().int().positive().nullable().optional(),
  dateAvailable: z.string().nullable().optional(),
  descriptions: z.array(descriptionSchema).optional(),
  images: z.array(imageSchema).optional(),
  categoryIds: z.array(z.number().int().positive()).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid product ID', 400)

  const body = await validateBody(event, updateProductSchema)

  const db = useDB()

  // Check existence
  const existing = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, id), eq(products.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Product not found', 404)

  // Build update object
  const updateData: Record<string, any> = { updatedAt: new Date() }
  if (body.model !== undefined) updateData.model = body.model
  if (body.sku !== undefined) updateData.sku = body.sku
  if (body.upc !== undefined) updateData.upc = body.upc
  if (body.ean !== undefined) updateData.ean = body.ean
  if (body.price !== undefined) updateData.price = String(body.price)
  if (body.cost !== undefined) updateData.cost = String(body.cost)
  if (body.quantity !== undefined) updateData.quantity = body.quantity
  if (body.image !== undefined) updateData.image = body.image
  if (body.shipping !== undefined) updateData.shipping = body.shipping
  if (body.weight !== undefined) updateData.weight = String(body.weight)
  if (body.minimum !== undefined) updateData.minimum = body.minimum
  if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder
  if (body.status !== undefined) updateData.status = body.status
  if (body.manufacturerId !== undefined) updateData.manufacturerId = body.manufacturerId
  if (body.taxClassId !== undefined) updateData.taxClassId = body.taxClassId
  if (body.dateAvailable !== undefined) updateData.dateAvailable = body.dateAvailable

  const [updated] = await db
    .update(products)
    .set(updateData)
    .where(eq(products.id, id))
    .returning()

  // Replace descriptions if provided
  if (body.descriptions) {
    await db.delete(productDescriptions).where(eq(productDescriptions.productId, id))
    if (body.descriptions.length > 0) {
      await db.insert(productDescriptions).values(
        body.descriptions.map((d) => ({
          productId: id,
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
  }

  // Replace images if provided
  if (body.images) {
    await db.delete(productImages).where(eq(productImages.productId, id))
    if (body.images.length > 0) {
      await db.insert(productImages).values(
        body.images.map((img) => ({
          productId: id,
          image: img.image,
          sortOrder: img.sortOrder,
        })),
      )
    }
  }

  // Replace categories if provided
  if (body.categoryIds) {
    await db.delete(productToCategories).where(eq(productToCategories.productId, id))
    if (body.categoryIds.length > 0) {
      await db.insert(productToCategories).values(
        body.categoryIds.map((catId) => ({
          productId: id,
          categoryId: catId,
        })),
      )
    }
  }

  return apiSuccess(updated, 'Product updated successfully')
})
