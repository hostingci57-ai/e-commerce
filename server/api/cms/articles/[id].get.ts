import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { articles, articleDescriptions } from '../../../database/schema'

const querySchema = z.object({
  languageId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid article ID', 400)

  const query = validateQuery(event, querySchema)
  const db = useDB()

  const result = await db
    .select()
    .from(articles)
    .where(and(eq(articles.id, id), eq(articles.tenantId, tenant.id)))
    .limit(1)

  if (!result[0]) return apiError('Article not found', 404)

  const descConditions = query.languageId
    ? and(eq(articleDescriptions.articleId, id), eq(articleDescriptions.languageId, query.languageId))
    : eq(articleDescriptions.articleId, id)

  const descriptions = await db
    .select()
    .from(articleDescriptions)
    .where(descConditions)

  return apiSuccess({
    ...result[0],
    descriptions,
  })
})
