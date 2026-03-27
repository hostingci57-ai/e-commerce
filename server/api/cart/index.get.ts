import { eq, and, or } from 'drizzle-orm'
import { carts, cartItems, products, productDescriptions } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const session = await getSession(event)
  const sessionId = getCookie(event, 'session_id')

  const db = useDB()

  // Find cart by customer ID or session ID
  const conditions = [eq(carts.tenantId, tenant.id)]

  if (session?.customerId) {
    conditions.push(eq(carts.customerId, session.customerId))
  } else if (sessionId) {
    conditions.push(eq(carts.sessionId, sessionId))
  } else {
    return apiSuccess({ items: [], total: 0 })
  }

  const cart = await db
    .select()
    .from(carts)
    .where(and(...conditions))
    .limit(1)

  if (!cart[0]) {
    return apiSuccess({ items: [], total: 0 })
  }

  // Get cart items with product info
  const items = await db
    .select({
      id: cartItems.id,
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      options: cartItems.options,
      productPrice: products.price,
      productImage: products.image,
      productStatus: products.status,
      productQuantity: products.quantity,
      productName: productDescriptions.name,
      productSlug: productDescriptions.slug,
    })
    .from(cartItems)
    .innerJoin(products, eq(products.id, cartItems.productId))
    .leftJoin(
      productDescriptions,
      eq(productDescriptions.productId, cartItems.productId),
    )
    .where(eq(cartItems.cartId, cart[0].id))

  // Calculate total
  const total = items.reduce((sum, item) => {
    return sum + Number(item.productPrice) * item.quantity
  }, 0)

  return apiSuccess({
    cartId: cart[0].id,
    items: items.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.productName,
      slug: item.productSlug,
      image: item.productImage,
      price: item.productPrice,
      quantity: item.quantity,
      options: item.options,
      lineTotal: String(Number(item.productPrice) * item.quantity),
      inStock: (item.productQuantity ?? 0) >= item.quantity,
    })),
    total: String(total),
    itemCount: items.length,
  })
})
