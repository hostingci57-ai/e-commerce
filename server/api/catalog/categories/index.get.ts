import { eq, and, sql, desc } from 'drizzle-orm'
import { z } from 'zod'
import { categories, categoryDescriptions } from '../../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  languageId: z.coerce.number().int().positive().optional(),
  parentId: z.coerce.number().int().optional(),
  status: z.enum(['true', 'false']).optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = [eq(categories.tenantId, tenant.id)]

  if (query.status !== undefined) {
    conditions.push(eq(categories.status, query.status === 'true'))
  }

  if (query.parentId !== undefined) {
    if (query.parentId === 0) {
      conditions.push(sql`${categories.parentId} IS NULL`)
    } else {
      conditions.push(eq(categories.parentId, query.parentId))
    }
  }

  const where = and(...conditions)

  const [data, countResult] = await Promise.all([
    db
      .select({
        id: categories.id,
        parentId: categories.parentId,
        image: categories.image,
        sortOrder: categories.sortOrder,
        status: categories.status,
        createdAt: categories.createdAt,
        name: categoryDescriptions.name,
        description: categoryDescriptions.description,
        slug: categoryDescriptions.slug,
      })
      .from(categories)
      .leftJoin(
        categoryDescriptions,
        and(
          eq(categoryDescriptions.categoryId, categories.id),
          query.languageId
            ? eq(categoryDescriptions.languageId, query.languageId)
            : sql`TRUE`,
        ),
      )
      .where(where)
      .orderBy(categories.sortOrder)
      .limit(query.limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(categories)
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
