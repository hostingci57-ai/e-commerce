import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { carts, cartItems } from '../../database/schema'

const removeSchema = z.object({
  itemId: z.coerce.number().int().positive(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, removeSchema)
  const session = await getSession(event)
  const sessionId = getCookie(event, 'session_id')

  const db = useDB()

  // Find cart
  const cartConditions = [eq(carts.tenantId, tenant.id)]
  if (session?.customerId) {
    cartConditions.push(eq(carts.customerId, session.customerId))
  } else if (sessionId) {
    cartConditions.push(eq(carts.sessionId, sessionId))
  } else {
    return apiError('Session required', 401)
  }

  const cart = await db
    .select()
    .from(carts)
    .where(and(...cartConditions))
    .limit(1)

  if (!cart[0]) return apiError('Cart not found', 404)

  // Find and remove item
  const item = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.id, query.itemId), eq(cartItems.cartId, cart[0].id)))
    .limit(1)

  if (!item[0]) return apiError('Cart item not found', 404)

  await db.delete(cartItems).where(eq(cartItems.id, query.itemId))
  await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cart[0].id))

  return apiSuccess(null, 'Item removed from cart')
})
