import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { reviews } from '../../../database/schema'

const updateReviewSchema = z.object({
  status: z.boolean().optional(),
  text: z.string().min(1).optional(),
  rating: z.number().int().min(1).max(5).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid review ID', 400)

  const body = await validateBody(event, updateReviewSchema)

  const db = useDB()

  const existing = await db
    .select({ id: reviews.id })
    .from(reviews)
    .where(and(eq(reviews.id, id), eq(reviews.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Review not found', 404)

  const [updated] = await db
    .update(reviews)
    .set(body)
    .where(eq(reviews.id, id))
    .returning()

  return apiSuccess(updated, 'Review updated successfully')
})
