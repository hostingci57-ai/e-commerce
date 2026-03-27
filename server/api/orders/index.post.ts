import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import {
  orders,
  orderProducts,
  orderTotals,
  orderHistory,
  products,
  productDescriptions,
} from '../../database/schema'

const orderItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
  options: z.array(z.object({
    optionId: z.number().int(),
    optionValueId: z.number().int(),
    name: z.string(),
    value: z.string(),
    type: z.string(),
  })).optional(),
})

const createOrderSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().max(255),
  phone: z.string().max(50).optional(),
  paymentFirstName: z.string().max(100).optional(),
  paymentLastName: z.string().max(100).optional(),
  paymentAddress1: z.string().max(255).optional(),
  paymentCity: z.string().max(100).optional(),
  paymentPostcode: z.string().max(20).optional(),
  paymentCountry: z.string().max(100).optional(),
  paymentZone: z.string().max(100).optional(),
  paymentMethod: z.string().max(255).optional(),
  paymentCode: z.string().max(100).optional(),
  shippingFirstName: z.string().max(100).optional(),
  shippingLastName: z.string().max(100).optional(),
  shippingAddress1: z.string().max(255).optional(),
  shippingCity: z.string().max(100).optional(),
  shippingPostcode: z.string().max(20).optional(),
  shippingCountry: z.string().max(100).optional(),
  shippingZone: z.string().max(100).optional(),
  shippingMethod: z.string().max(255).optional(),
  shippingCode: z.string().max(100).optional(),
  comment: z.string().optional(),
  currencyCode: z.string().length(3),
  currencyValue: z.coerce.number().default(1),
  orderStatusId: z.number().int().positive(),
  languageId: z.number().int().positive().optional(),
  items: z.array(orderItemSchema).min(1),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createOrderSchema)
  const session = await getSession(event)
  const db = useDB()
  const pool = usePool()

  // Pre-validate: fetch products and check stock
  const orderItemsData = []
  let subtotal = 0

  for (const item of body.items) {
    const [product] = await db
      .select()
      .from(products)
      .where(and(eq(products.id, item.productId), eq(products.tenantId, tenant.id)))
      .limit(1)

    if (!product) return apiError(`Product ${item.productId} not found`, 404)

    if ((product.quantity ?? 0) < item.quantity) {
      return apiError(`Insufficient stock for product ${item.productId}`, 400)
    }

    const [desc] = await db
      .select({ name: productDescriptions.name })
      .from(productDescriptions)
      .where(eq(productDescriptions.productId, item.productId))
      .limit(1)

    const price = Number(product.price)
    const total = price * item.quantity
    subtotal += total

    orderItemsData.push({
      productId: item.productId,
      name: desc?.name ?? 'Unknown',
      model: product.model ?? '',
      quantity: item.quantity,
      price: String(price),
      total: String(total),
      tax: '0',
      options: item.options,
    })
  }

  // === TRANSACTION: Create order + reduce stock atomically ===
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    // Atomic stock reduction with WHERE quantity >= check
    for (const item of orderItemsData) {
      const stockResult = await client.query(
        `UPDATE products SET quantity = quantity - $1, updated_at = NOW()
         WHERE id = $2 AND quantity >= $1`,
        [item.quantity, item.productId],
      )

      if (stockResult.rowCount === 0) {
        await client.query('ROLLBACK')
        return apiError(`Insufficient stock for "${item.name}"`, 400)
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
       RETURNING *`,
      [
        tenant.id, session?.customerId ?? null, body.orderStatusId,
        body.firstName, body.lastName, body.email, body.phone ?? null,
        body.paymentFirstName ?? null, body.paymentLastName ?? null,
        body.paymentAddress1 ?? null, body.paymentCity ?? null, body.paymentPostcode ?? null,
        body.paymentCountry ?? null, body.paymentZone ?? null,
        body.paymentMethod ?? null, body.paymentCode ?? null,
        body.shippingFirstName ?? null, body.shippingLastName ?? null,
        body.shippingAddress1 ?? null, body.shippingCity ?? null, body.shippingPostcode ?? null,
        body.shippingCountry ?? null, body.shippingZone ?? null,
        body.shippingMethod ?? null, body.shippingCode ?? null,
        body.comment ?? null, String(subtotal), body.currencyCode, String(body.currencyValue),
        getRequestIP(event) ?? null, body.languageId ?? null,
      ],
    )

    const orderId = orderResult.rows[0].id

    // Insert order products
    for (const item of orderItemsData) {
      const opResult = await client.query(
        `INSERT INTO order_products (order_id, product_id, name, model, quantity, price, total, tax)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
        [orderId, item.productId, item.name, item.model, item.quantity, item.price, item.total, item.tax],
      )

      // Insert order options if any
      if (item.options && item.options.length > 0) {
        for (const opt of item.options) {
          await client.query(
            `INSERT INTO order_options (order_product_id, option_id, option_value_id, name, value, type)
             VALUES ($1,$2,$3,$4,$5,$6)`,
            [opResult.rows[0].id, opt.optionId, opt.optionValueId, opt.name, opt.value, opt.type],
          )
        }
      }
    }

    // Insert order totals
    await client.query(
      `INSERT INTO order_totals (order_id, code, title, value, sort_order) VALUES ($1,$2,$3,$4,$5),($1,$6,$7,$8,$9)`,
      [orderId, 'sub_total', 'Sub-Total', String(subtotal), 1, 'total', 'Total', String(subtotal), 9],
    )

    // Insert initial history
    await client.query(
      `INSERT INTO order_history (order_id, order_status_id, comment, notify) VALUES ($1,$2,$3,$4)`,
      [orderId, body.orderStatusId, 'Order created', false],
    )

    await client.query('COMMIT')

    return apiSuccess(orderResult.rows[0], 'Order created successfully')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('[orders] Transaction failed:', err)
    return apiError('Failed to create order', 500)
  } finally {
    client.release()
  }
})
