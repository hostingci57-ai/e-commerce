import { eq, and } from 'drizzle-orm'
import { coupons } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid coupon ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: coupons.id })
    .from(coupons)
    .where(and(eq(coupons.id, id), eq(coupons.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Coupon not found', 404)

  await db.delete(coupons).where(eq(coupons.id, id))

  return apiSuccess(null, 'Coupon deleted successfully')
})
