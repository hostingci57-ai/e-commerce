import { eq, and } from 'drizzle-orm'
import {
  orders,
  orderProducts,
  orderOptions,
  orderTotals,
  orderHistory,
  orderStatuses,
} from '../../database/schema'

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const session = await requireAuth(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid order ID', 400)

  const db = useDB()

  const conditions = [eq(orders.id, id), eq(orders.tenantId, tenant.id)]

  // Customers can only view their own orders
  if (session.customerId && !session.userId) {
    conditions.push(eq(orders.customerId, session.customerId))
  }

  const result = await db
    .select()
    .from(orders)
    .where(and(...conditions))
    .limit(1)

  if (!result[0]) return apiError('Order not found', 404)

  // Fetch related data
  const [items, totals, history] = await Promise.all([
    db.select().from(orderProducts).where(eq(orderProducts.orderId, id)),
    db.select().from(orderTotals).where(eq(orderTotals.orderId, id)).orderBy(orderTotals.sortOrder),
    db
      .select({
        id: orderHistory.id,
        comment: orderHistory.comment,
        notify: orderHistory.notify,
        createdAt: orderHistory.createdAt,
        statusName: orderStatuses.name,
      })
      .from(orderHistory)
      .leftJoin(orderStatuses, eq(orderStatuses.id, orderHistory.orderStatusId))
      .where(eq(orderHistory.orderId, id))
      .orderBy(orderHistory.createdAt),
  ])

  // Fetch options for each order product
  const itemsWithOptions = await Promise.all(
    items.map(async (item) => {
      const options = await db
        .select()
        .from(orderOptions)
        .where(eq(orderOptions.orderProductId, item.id))
      return { ...item, options }
    }),
  )

  return apiSuccess({
    ...result[0],
    items: itemsWithOptions,
    totals,
    history,
  })
})
