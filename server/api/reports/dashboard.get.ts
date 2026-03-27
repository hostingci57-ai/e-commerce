import { eq, and, sql, gte, desc } from 'drizzle-orm'
import { orders, customers, products, reviews } from '../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const db = useDB()
  const tenantCondition = eq(orders.tenantId, tenant.id)

  // Date ranges
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  const [
    totalOrders,
    totalRevenue,
    totalCustomers,
    totalProducts,
    recentOrders,
    ordersLast30Days,
    revenueLast30Days,
    newCustomersLast30Days,
    pendingReviews,
  ] = await Promise.all([
    // Total orders
    db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(tenantCondition),
    // Total revenue
    db
      .select({ total: sql<string>`COALESCE(SUM(${orders.total}::numeric), 0)` })
      .from(orders)
      .where(tenantCondition),
    // Total customers
    db
      .select({ count: sql<number>`count(*)` })
      .from(customers)
      .where(eq(customers.tenantId, tenant.id)),
    // Total products
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(eq(products.tenantId, tenant.id)),
    // Recent orders (last 5)
    db
      .select({
        id: orders.id,
        firstName: orders.firstName,
        lastName: orders.lastName,
        total: orders.total,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(tenantCondition)
      .orderBy(desc(orders.createdAt))
      .limit(5),
    // Orders last 30 days
    db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(and(tenantCondition, gte(orders.createdAt, thirtyDaysAgo))),
    // Revenue last 30 days
    db
      .select({ total: sql<string>`COALESCE(SUM(${orders.total}::numeric), 0)` })
      .from(orders)
      .where(and(tenantCondition, gte(orders.createdAt, thirtyDaysAgo))),
    // New customers last 30 days
    db
      .select({ count: sql<number>`count(*)` })
      .from(customers)
      .where(and(eq(customers.tenantId, tenant.id), gte(customers.createdAt, thirtyDaysAgo))),
    // Pending reviews
    db
      .select({ count: sql<number>`count(*)` })
      .from(reviews)
      .where(and(eq(reviews.tenantId, tenant.id), eq(reviews.status, false))),
  ])

  return apiSuccess({
    summary: {
      totalOrders: Number(totalOrders[0].count),
      totalRevenue: totalRevenue[0].total,
      totalCustomers: Number(totalCustomers[0].count),
      totalProducts: Number(totalProducts[0].count),
    },
    last30Days: {
      orders: Number(ordersLast30Days[0].count),
      revenue: revenueLast30Days[0].total,
      newCustomers: Number(newCustomersLast30Days[0].count),
    },
    pendingReviews: Number(pendingReviews[0].count),
    recentOrders,
  })
})
