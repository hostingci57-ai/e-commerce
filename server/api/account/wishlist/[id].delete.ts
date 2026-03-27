import { eq, and } from 'drizzle-orm'
import { customerWishlist } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid wishlist item ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: customerWishlist.id })
    .from(customerWishlist)
    .where(
      and(
        eq(customerWishlist.id, id),
        eq(customerWishlist.customerId, session.customerId),
        eq(customerWishlist.tenantId, tenant.id),
      ),
    )
    .limit(1)

  if (!existing[0]) return apiError('Wishlist item not found', 404)

  await db.delete(customerWishlist).where(eq(customerWishlist.id, id))

  return apiSuccess(null, 'Product removed from wishlist')
})
