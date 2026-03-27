import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import {
  products,
  productDescriptions,
  productImages,
  productOptions,
  productOptionValues,
  productAttributes,
  productToCategories,
  reviews,
} from '../../../database/schema'

const querySchema = z.object({
  languageId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid product ID', 400)

  const query = validateQuery(event, querySchema)
  const db = useDB()

  // Get product
  const result = await db
    .select()
    .from(products)
    .where(and(eq(products.id, id), eq(products.tenantId, tenant.id)))
    .limit(1)

  const product = result[0]
  if (!product) return apiError('Product not found', 404)

  // Increment viewed count
  await db
    .update(products)
    .set({ viewed: (product.viewed ?? 0) + 1 })
    .where(eq(products.id, id))

  // Fetch related data in parallel
  const descConditions = query.languageId
    ? and(eq(productDescriptions.productId, id), eq(productDescriptions.languageId, query.languageId))
    : eq(productDescriptions.productId, id)

  const [descriptions, images, options, attrs, catIds, productReviews] = await Promise.all([
    db.select().from(productDescriptions).where(descConditions),
    db.select().from(productImages).where(eq(productImages.productId, id)).orderBy(productImages.sortOrder),
    db
      .select()
      .from(productOptions)
      .where(eq(productOptions.productId, id)),
    db
      .select()
      .from(productAttributes)
      .where(
        query.languageId
          ? and(eq(productAttributes.productId, id), eq(productAttributes.languageId, query.languageId))
          : eq(productAttributes.productId, id),
      ),
    db
      .select({ categoryId: productToCategories.categoryId })
      .from(productToCategories)
      .where(eq(productToCategories.productId, id)),
    db
      .select()
      .from(reviews)
      .where(and(eq(reviews.productId, id), eq(reviews.status, true)))
      .orderBy(reviews.createdAt),
  ])

  // Fetch option values for each product option
  const optionIds = options.map((o) => o.id)
  let optionValues: any[] = []
  if (optionIds.length > 0) {
    optionValues = await db
      .select()
      .from(productOptionValues)
      .where(
        eq(productOptionValues.productOptionId, optionIds[0]), // For simplicity; in production use inArray
      )
    // For multiple options, fetch all
    if (optionIds.length > 1) {
      for (let i = 1; i < optionIds.length; i++) {
        const vals = await db
          .select()
          .from(productOptionValues)
          .where(eq(productOptionValues.productOptionId, optionIds[i]))
        optionValues.push(...vals)
      }
    }
  }

  // Map option values to options
  const optionsWithValues = options.map((opt) => ({
    ...opt,
    values: optionValues.filter((v) => v.productOptionId === opt.id),
  }))

  return apiSuccess({
    ...product,
    descriptions,
    images,
    options: optionsWithValues,
    attributes: attrs,
    categoryIds: catIds.map((c) => c.categoryId),
    reviews: productReviews,
  })
})
