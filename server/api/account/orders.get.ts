import { eq, and, sql, desc } from 'drizzle-orm'
import { z } from 'zod'
import { orders, orderStatuses } from '../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const where = and(
    eq(orders.tenantId, tenant.id),
    eq(orders.customerId, session.customerId),
  )

  const [data, countResult] = await Promise.all([
    db
      .select({
        id: orders.id,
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
