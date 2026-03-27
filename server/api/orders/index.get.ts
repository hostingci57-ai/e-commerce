import { eq, and, sql, desc } from 'drizzle-orm'
import { z } from 'zod'
import { orders, orderStatuses } from '../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  statusId: z.coerce.number().int().positive().optional(),
  customerId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const session = await requireAuth(event)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = [eq(orders.tenantId, tenant.id)]

  // If customer, only show their orders
  if (session.customerId && !session.userId) {
    conditions.push(eq(orders.customerId, session.customerId))
  } else if (session.userId && query.customerId) {
    // Admin filtering by customer
    conditions.push(eq(orders.customerId, query.customerId))
  }

  if (query.statusId) {
    conditions.push(eq(orders.orderStatusId, query.statusId))
  }

  const where = and(...conditions)

  const [data, countResult] = await Promise.all([
    db
      .select({
        id: orders.id,
        customerId: orders.customerId,
        firstName: orders.firstName,
        lastName: orders.lastName,
        email: orders.email,
        total: orders.total,
        currencyCode: orders.currencyCode,
        orderStatusId: orders.orderStatusId,
        statusName: orderStatuses.name,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(orderStatuses, eq(orderStatuses.id, orders.orderStatusId))
      .where(where)
      .orderBy(desc(orders.createdAt))
      .limit(query.limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(orders).where(where),
  ])

  return apiSuccess({
    items: data,
    pagination: {
      page: query.page,
      limit: query.limit,
      total: Number(countResult[0].count),
      totalPages: Math.ceil(Number(countResult[0].count) / query.limit),
    },
  })
})
