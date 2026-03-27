import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { categories, categoryDescriptions } from '../../../database/schema'

const querySchema = z.object({
  languageId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid category ID', 400)

  const query = validateQuery(event, querySchema)
  const db = useDB()

  const result = await db
    .select()
    .from(categories)
    .where(and(eq(categories.id, id), eq(categories.tenantId, tenant.id)))
    .limit(1)

  if (!result[0]) return apiError('Category not found', 404)

  const descConditions = query.languageId
    ? and(eq(categoryDescriptions.categoryId, id), eq(categoryDescriptions.languageId, query.languageId))
    : eq(categoryDescriptions.categoryId, id)

  const descriptions = await db
    .select()
    .from(categoryDescriptions)
    .where(descConditions)

  return apiSuccess({
    ...result[0],
    descriptions,
  })
})
