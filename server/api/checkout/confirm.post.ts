import { eq, and, sql } from 'drizzle-orm'
import { z } from 'zod'
import {
  carts,
  cartItems,
  products,
  productDescriptions,
  orders,
  orderProducts,
  orderTotals,
  orderHistory,
  orderStatuses,
} from '../../database/schema'

const confirmSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().max(50).optional(),
  paymentMethod: z.string().min(1).max(255),
  paymentCode: z.string().min(1).max(100),
  shippingMethod: z.string().max(255).optional(),
  shippingCode: z.string().max(100).optional(),
  shippingFirstName: z.string().max(100).optional(),
  shippingLastName: z.string().max(100).optional(),
  shippingAddress1: z.string().max(255).optional(),
  shippingCity: z.string().max(100).optional(),
  shippingPostcode: z.string().max(20).optional(),
  shippingCountry: z.string().max(100).optional(),
  shippingZone: z.string().max(100).optional(),
  paymentFirstName: z.string().max(100).optional(),
  paymentLastName: z.string().max(100).optional(),
  paymentAddress1: z.string().max(255).optional(),
  paymentCity: z.string().max(100).optional(),
  paymentPostcode: z.string().max(20).optional(),
  paymentCountry: z.string().max(100).optional(),
  paymentZone: z.string().max(100).optional(),
  comment: z.string().optional(),
  currencyCode: z.string().length(3).default('USD'),
  languageId: z.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const session = await getSession(event)
  const sessionId = getCookie(event, 'session_id')
  const body = await validateBody(event, confirmSchema)

  const db = useDB()
  const pool = usePool()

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

  // Get cart items with product info
  const items = await db
    .select({
      id: cartItems.id,
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      options: cartItems.options,
      price: products.price,
      model: products.model,
      productQuantity: products.quantity,
    })
    .from(cartItems)
    .innerJoin(products, eq(products.id, cartItems.productId))
    .where(eq(cartItems.cartId, cart[0].id))

  if (items.length === 0) return apiError('Cart is empty', 400)

  // Pre-validate stock before transaction
  for (const item of items) {
    if ((item.productQuantity ?? 0) < item.quantity) {
      const [desc] = await db
        .select({ name: productDescriptions.name })
        .from(productDescriptions)
        .where(eq(productDescriptions.productId, item.productId))
        .limit(1)
      return apiError(`Insufficient stock for "${desc?.name ?? 'product'}"`, 400)
    }
  }

  // Get default pending status
  const pendingStatus = await db
    .select()
    .from(orderStatuses)
    .where(eq(orderStatuses.name, 'Pending'))
    .limit(1)

  const statusId = pendingStatus[0]?.id ?? 1

  // === TRANSACTION: Order creation + stock reduction ===
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    // Calculate subtotal and prepare items
    let subtotal = 0
    const orderItemsData = []

    for (const item of items) {
      const price = Number(item.price)
      const total = price * item.quantity
      subtotal += total

      const [desc] = await db
        .select({ name: productDescriptions.name })
        .from(productDescriptions)
        .where(eq(productDescriptions.productId, item.productId))
        .limit(1)

      orderItemsData.push({
        productId: item.productId,
        name: desc?.name ?? 'Unknown',
        model: item.model ?? '',
        quantity: item.quantity,
        price: String(price),
        total: String(total),
      })

      // Atomic stock reduction with WHERE quantity >= check (prevents overselling)
      const stockResult = await client.query(
        `UPDATE products SET quantity = quantity - $1, updated_at = NOW()
         WHERE id = $2 AND quantity >= $1`,
        [item.quantity, item.productId],
      )

      if (stockResult.rowCount === 0) {
        await client.query('ROLLBACK')
        return apiError(`Insufficient stock for "${desc?.name ?? 'product'}"`, 400)
      }
    }

    // Create order
    const orderResult = await client.query(
      `INSERT INTO orders (tenant_id, customer_id, order_status_id, first_name, last_name, email, phone,
        payment_first_name, payment_last_name, payment_address_1, payment_city, payment_postcode,
        payment_country, payment_zone, payment_method, payment_code,
        shipping_first_name, shipping_last_name, shipping_address_1, shipping_city, shipping_postcode,
        shipping_country, shipping_zone, shipping_method, shipping_code,
        comment, total, currency_code, currency_value, ip, language_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31)
       RETURNING id, total`,
      [
        tenant.id, session?.customerId ?? null, statusId,
        body.firstName, body.lastName, body.email, body.phone ?? null,
        body.paymentFirstName ?? body.firstName, body.paymentLastName ?? body.lastName,
        body.paymentAddress1 ?? null, body.paymentCity ?? null, body.paymentPostcode ?? null,
        body.paymentCountry ?? null, body.paymentZone ?? null, body.paymentMethod, body.paymentCode,
        body.shippingFirstName ?? body.firstName, body.shippingLastName ?? body.lastName,
        body.shippingAddress1 ?? null, body.shippingCity ?? null, body.shippingPostcode ?? null,
        body.shippingCountry ?? null, body.shippingZone ?? null, body.shippingMethod ?? null, body.shippingCode ?? null,
        body.comment ?? null, String(subtotal), body.currencyCode, '1',
        getRequestIP(event) ?? null, body.languageId ?? null,
      ],
    )

    const orderId = orderResult.rows[0].id

    // Insert order products
    for (const item of orderItemsData) {
      await client.query(
        `INSERT INTO order_products (order_id, product_id, name, model, quantity, price, total, tax)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [orderId, item.productId, item.name, item.model, item.quantity, item.price, item.total, '0'],
      )
    }

    // Insert order totals
    await client.query(
      `INSERT INTO order_totals (order_id, code, title, value, sort_order) VALUES ($1,$2,$3,$4,$5),($1,$6,$7,$8,$9)`,
      [orderId, 'sub_total', 'Sub-Total', String(subtotal), 1, 'total', 'Total', String(subtotal), 9],
    )

    // Insert order history
    await client.query(
      `INSERT INTO order_history (order_id, order_status_id, comment, notify) VALUES ($1,$2,$3,$4)`,
      [orderId, statusId, 'Order confirmed via checkout', true],
    )

    // Clear cart
    await client.query('DELETE FROM cart_items WHERE cart_id = $1', [cart[0].id])
    await client.query('DELETE FROM carts WHERE id = $1', [cart[0].id])

    await client.query('COMMIT')

    return apiSuccess({
      orderId,
      total: String(subtotal),
      status: 'pending',
    }, 'Order confirmed successfully')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('[checkout] Transaction failed:', err)
    return apiError('Failed to process order', 500)
  } finally {
    client.release()
  }
})
