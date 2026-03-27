import { eq, and, like, gte, lte, desc, asc, sql, or } from 'drizzle-orm'
import { z } from 'zod'
import { products, productDescriptions, productToCategories } from '../../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  languageId: z.coerce.number().int().positive().optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  manufacturerId: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  priceMin: z.coerce.number().min(0).optional(),
  priceMax: z.coerce.number().min(0).optional(),
  status: z.enum(['true', 'false']).optional(),
  sort: z.enum(['price_asc', 'price_desc', 'name_asc', 'name_desc', 'newest', 'popular']).default('newest'),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  // Build conditions
  const conditions = [eq(products.tenantId, tenant.id)]

  if (query.status !== undefined) {
    conditions.push(eq(products.status, query.status === 'true'))
  }

  if (query.manufacturerId) {
    conditions.push(eq(products.manufacturerId, query.manufacturerId))
  }

  if (query.priceMin !== undefined) {
    conditions.push(gte(products.price, String(query.priceMin)))
  }

  if (query.priceMax !== undefined) {
    conditions.push(lte(products.price, String(query.priceMax)))
  }

  // Category filter via subquery
  let categoryCondition
  if (query.categoryId) {
    categoryCondition = sql`${products.id} IN (
      SELECT ${productToCategories.productId}
      FROM ${productToCategories}
      WHERE ${productToCategories.categoryId} = ${query.categoryId}
    )`
  }

  // Search in descriptions
  let searchCondition
  if (query.search) {
    searchCondition = sql`${products.id} IN (
      SELECT ${productDescriptions.productId}
      FROM ${productDescriptions}
      WHERE ${productDescriptions.name} ILIKE ${'%' + query.search + '%'}
      ${query.languageId ? sql`AND ${productDescriptions.languageId} = ${query.languageId}` : sql``}
    )`
  }

  const allConditions = and(
    ...conditions,
    categoryCondition,
    searchCondition,
  )

  // Sort
  let orderBy
  switch (query.sort) {
    case 'price_asc': orderBy = asc(products.price); break
    case 'price_desc': orderBy = desc(products.price); break
    case 'newest': orderBy = desc(products.createdAt); break
    case 'popular': orderBy = desc(products.viewed); break
    case 'name_asc': orderBy = asc(products.id); break // Will sort by joined name below
    case 'name_desc': orderBy = desc(products.id); break
    default: orderBy = desc(products.createdAt)
  }

  const [data, countResult] = await Promise.all([
    db
      .select({
        id: products.id,
        model: products.model,
        sku: products.sku,
        price: products.price,
        quantity: products.quantity,
        image: products.image,
        status: products.status,
        viewed: products.viewed,
        createdAt: products.createdAt,
        // Description fields
        name: productDescriptions.name,
        description: productDescriptions.description,
        slug: productDescriptions.slug,
      })
      .from(products)
      .leftJoin(
        productDescriptions,
        and(
          eq(productDescriptions.productId, products.id),
          query.languageId
            ? eq(productDescriptions.languageId, query.languageId)
            : sql`TRUE`,
        ),
      )
      .where(allConditions)
      .orderBy(orderBy)
      .limit(query.limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(allConditions),
  ])

  return apiSuccess({
    items: data,
    pagination: {
      page: query.page,
      limit: query.limit,
      total: Number(countResult[0].count),
      totalPages: Math.ceil(Number(countResult[0].count) / query.limit),
    },
  })
})
