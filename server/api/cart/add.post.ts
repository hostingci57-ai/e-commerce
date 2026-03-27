import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { carts, cartItems, products } from '../../database/schema'

const addToCartSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive().default(1),
  options: z.any().optional().default([]),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, addToCartSchema)
  const session = await getSession(event)
  const sessionId = getCookie(event, 'session_id')

  const db = useDB()

  // Verify product exists and is in stock
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, body.productId), eq(products.tenantId, tenant.id), eq(products.status, true)))
    .limit(1)

  if (!product) return apiError('Product not found or unavailable', 404)

  // Find or create cart
  const cartConditions = [eq(carts.tenantId, tenant.id)]
  if (session?.customerId) {
    cartConditions.push(eq(carts.customerId, session.customerId))
  } else if (sessionId) {
    cartConditions.push(eq(carts.sessionId, sessionId))
  } else {
    return apiError('Session required', 401)
  }

  let cart = await db
    .select()
    .from(carts)
    .where(and(...cartConditions))
    .limit(1)

  let cartId: number

  if (!cart[0]) {
    const [newCart] = await db
      .insert(carts)
      .values({
        tenantId: tenant.id,
        customerId: session?.customerId ?? null,
        sessionId: sessionId ?? null,
      })
      .returning()
    cartId = newCart.id
  } else {
    cartId = cart[0].id
  }

  // Check if product already in cart
  const existingItem = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.cartId, cartId), eq(cartItems.productId, body.productId)))
    .limit(1)

  if (existingItem[0]) {
    // Update quantity
    const newQty = existingItem[0].quantity + body.quantity
    await db
      .update(cartItems)
      .set({ quantity: newQty })
      .where(eq(cartItems.id, existingItem[0].id))
  } else {
    // Add new item
    await db.insert(cartItems).values({
      cartId,
      productId: body.productId,
      quantity: body.quantity,
      options: body.options,
    })
  }

  // Update cart timestamp
  await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cartId))

  return apiSuccess({ cartId }, 'Product added to cart')
})
