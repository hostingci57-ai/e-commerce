import { eq, and, sql, like } from 'drizzle-orm'
import { z } from 'zod'
import { manufacturers } from '../../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  search: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = [eq(manufacturers.tenantId, tenant.id)]
  if (query.search) {
    conditions.push(like(manufacturers.name, `%${query.search}%`))
  }

  const where = and(...conditions)

  const [data, countResult] = await Promise.all([
    db.select().from(manufacturers).where(where).orderBy(manufacturers.sortOrder).limit(query.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(manufacturers).where(where),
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
