import { eq, and, sql, desc } from 'drizzle-orm'
import { z } from 'zod'
import { articles, articleDescriptions } from '../../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  languageId: z.coerce.number().int().positive().optional(),
  topicId: z.coerce.number().int().positive().optional(),
  status: z.enum(['true', 'false']).optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = [eq(articles.tenantId, tenant.id)]
  if (query.topicId) {
    conditions.push(eq(articles.topicId, query.topicId))
  }
  if (query.status !== undefined) {
    conditions.push(eq(articles.status, query.status === 'true'))
  }

  const where = and(...conditions)

  const [data, countResult] = await Promise.all([
    db
      .select({
        id: articles.id,
        topicId: articles.topicId,
        image: articles.image,
        sortOrder: articles.sortOrder,
        status: articles.status,
        createdAt: articles.createdAt,
        title: articleDescriptions.title,
        slug: articleDescriptions.slug,
      })
      .from(articles)
      .leftJoin(
        articleDescriptions,
        and(
          eq(articleDescriptions.articleId, articles.id),
          query.languageId
            ? eq(articleDescriptions.languageId, query.languageId)
            : sql`TRUE`,
        ),
      )
      .where(where)
      .orderBy(desc(articles.createdAt))
      .limit(query.limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(articles).where(where),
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
