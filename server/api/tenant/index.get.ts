import { eq, like, sql, desc } from 'drizzle-orm'
import { z } from 'zod'
import { tenants } from '../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = []
  if (query.search) {
    conditions.push(like(tenants.name, `%${query.search}%`))
  }

  const where = conditions.length > 0 ? conditions[0] : undefined

  const [data, countResult] = await Promise.all([
    db
      .select()
      .from(tenants)
      .where(where)
      .orderBy(desc(tenants.createdAt))
      .limit(query.limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(tenants)
      .where(where),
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
