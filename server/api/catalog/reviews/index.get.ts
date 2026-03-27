import { eq, and, sql, desc } from 'drizzle-orm'
import { z } from 'zod'
import { reviews } from '../../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  productId: z.coerce.number().int().positive().optional(),
  status: z.enum(['true', 'false']).optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = [eq(reviews.tenantId, tenant.id)]

  if (query.productId) {
    conditions.push(eq(reviews.productId, query.productId))
  }

  if (query.status !== undefined) {
    conditions.push(eq(reviews.status, query.status === 'true'))
  }

  const where = and(...conditions)

  const [data, countResult] = await Promise.all([
    db.select().from(reviews).where(where).orderBy(desc(reviews.createdAt)).limit(query.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(reviews).where(where),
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
