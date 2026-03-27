import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { carts, cartItems, products, productDescriptions } from '../../database/schema'

const checkoutSchema = z.object({
  shippingAddressId: z.number().int().positive().optional(),
  billingAddressId: z.number().int().positive().optional(),
  shippingAddress: z.object({
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    address1: z.string().min(1).max(255),
    city: z.string().min(1).max(100),
    postcode: z.string().max(20).optional(),
    country: z.string().max(100),
    zone: z.string().max(100).optional(),
  }).optional(),
  billingAddress: z.object({
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    address1: z.string().min(1).max(255),
    city: z.string().min(1).max(100),
    postcode: z.string().max(20).optional(),
    country: z.string().max(100),
    zone: z.string().max(100).optional(),
  }).optional(),
  sameAsBilling: z.boolean().default(true),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const session = await getSession(event)
  const sessionId = getCookie(event, 'session_id')
  const body = await validateBody(event, checkoutSchema)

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

  if (!cart[0]) return apiError('Cart is empty', 400)

  // Get cart items
  const items = await db
    .select({
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      options: cartItems.options,
      price: products.price,
      productQuantity: products.quantity,
      status: products.status,
      name: productDescriptions.name,
    })
    .from(cartItems)
    .innerJoin(products, eq(products.id, cartItems.productId))
    .leftJoin(productDescriptions, eq(productDescriptions.productId, cartItems.productId))
    .where(eq(cartItems.cartId, cart[0].id))

  if (items.length === 0) return apiError('Cart is empty', 400)

  // Validate stock
  for (const item of items) {
    if (!item.status) {
      return apiError(`Product "${item.name}" is no longer available`, 400)
    }
    if ((item.productQuantity ?? 0) < item.quantity) {
      return apiError(`Insufficient stock for "${item.name}"`, 400)
    }
  }

  // Calculate totals
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)

  return apiSuccess({
    cartId: cart[0].id,
    items: items.map((item) => ({
      productId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      lineTotal: String(Number(item.price) * item.quantity),
    })),
    subtotal: String(subtotal),
    shippingAddress: body.shippingAddress,
    billingAddress: body.sameAsBilling ? body.shippingAddress : body.billingAddress,
    readyForConfirmation: true,
  })
})
