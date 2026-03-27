import { eq, and, sql } from 'drizzle-orm'
import { z } from 'zod'
import { pages, pageDescriptions } from '../../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  languageId: z.coerce.number().int().positive().optional(),
  status: z.enum(['true', 'false']).optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = [eq(pages.tenantId, tenant.id)]
  if (query.status !== undefined) {
    conditions.push(eq(pages.status, query.status === 'true'))
  }

  const where = and(...conditions)

  const [data, countResult] = await Promise.all([
    db
      .select({
        id: pages.id,
        sortOrder: pages.sortOrder,
        status: pages.status,
        title: pageDescriptions.title,
        slug: pageDescriptions.slug,
      })
      .from(pages)
      .leftJoin(
        pageDescriptions,
        and(
          eq(pageDescriptions.pageId, pages.id),
          query.languageId
            ? eq(pageDescriptions.languageId, query.languageId)
            : sql`TRUE`,
        ),
      )
      .where(where)
      .orderBy(pages.sortOrder)
      .limit(query.limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(pages).where(where),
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
