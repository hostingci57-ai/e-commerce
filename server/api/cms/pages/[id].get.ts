import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { pages, pageDescriptions } from '../../../database/schema'

const querySchema = z.object({
  languageId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid page ID', 400)

  const query = validateQuery(event, querySchema)
  const db = useDB()

  const result = await db
    .select()
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.tenantId, tenant.id)))
    .limit(1)

  if (!result[0]) return apiError('Page not found', 404)

  const descConditions = query.languageId
    ? and(eq(pageDescriptions.pageId, id), eq(pageDescriptions.languageId, query.languageId))
    : eq(pageDescriptions.pageId, id)

  const descriptions = await db
    .select()
    .from(pageDescriptions)
    .where(descConditions)

  return apiSuccess({
    ...result[0],
    descriptions,
  })
})
