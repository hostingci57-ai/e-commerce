import { eq, and } from 'drizzle-orm'
import { reviews } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid review ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: reviews.id })
    .from(reviews)
    .where(and(eq(reviews.id, id), eq(reviews.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Review not found', 404)

  await db.delete(reviews).where(eq(reviews.id, id))

  return apiSuccess(null, 'Review deleted successfully')
})
