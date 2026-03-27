import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { orders, orderHistory } from '../../database/schema'

const updateOrderSchema = z.object({
  orderStatusId: z.number().int().positive(),
  comment: z.string().optional(),
  notify: z.boolean().default(false),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid order ID', 400)

  const body = await validateBody(event, updateOrderSchema)

  const db = useDB()

  const existing = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.id, id), eq(orders.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Order not found', 404)

  // Update order status
  const [updated] = await db
    .update(orders)
    .set({ orderStatusId: body.orderStatusId, updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning()

  // Add history entry
  await db.insert(orderHistory).values({
    orderId: id,
    orderStatusId: body.orderStatusId,
    comment: body.comment ?? null,
    notify: body.notify,
  })

  return apiSuccess(updated, 'Order status updated successfully')
})
