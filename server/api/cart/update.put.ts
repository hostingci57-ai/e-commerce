import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { carts, cartItems } from '../../database/schema'

const updateCartSchema = z.object({
  itemId: z.number().int().positive(),
  quantity: z.number().int().min(0), // 0 = remove
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, updateCartSchema)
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

  // Find item
  const item = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.id, body.itemId), eq(cartItems.cartId, cart[0].id)))
    .limit(1)

  if (!item[0]) return apiError('Cart item not found', 404)

  if (body.quantity === 0) {
    // Remove item
    await db.delete(cartItems).where(eq(cartItems.id, body.itemId))
  } else {
    // Update quantity
    await db
      .update(cartItems)
      .set({ quantity: body.quantity })
      .where(eq(cartItems.id, body.itemId))
  }

  await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cart[0].id))

  return apiSuccess(null, body.quantity === 0 ? 'Item removed from cart' : 'Cart updated')
})
