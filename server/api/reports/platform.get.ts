import { sql, desc, eq } from 'drizzle-orm'
import { tenants, orders, customers, products } from '../../database/schema'

export default defineEventHandler(async (event) => {
  // Only super admins can access platform-wide reports
  await requireSuperAdmin(event)

  const db = useDB()

  const [
    totalTenantsResult,
    totalOrdersResult,
    totalRevenueResult,
    totalCustomersResult,
    recentTenantsResult,
    planDistributionResult,
    tenantSalesSummaryResult,
  ] = await Promise.all([
    // Total tenants
    db
      .select({ count: sql<number>`count(*)` })
      .from(tenants),

    // Total orders (all tenants)
    db
      .select({ count: sql<number>`count(*)` })
      .from(orders),

    // Total revenue (all tenants)
    db
      .select({ total: sql<string>`COALESCE(SUM(${orders.total}::numeric), 0)` })
      .from(orders),

    // Total customers (all tenants)
    db
      .select({ count: sql<number>`count(*)` })
      .from(customers),

    // Recent tenants (last 10)
    db
      .select({
        id: tenants.id,
        name: tenants.name,
        slug: tenants.slug,
        plan: tenants.plan,
        status: tenants.status,
        createdAt: tenants.createdAt,
      })
      .from(tenants)
      .orderBy(desc(tenants.createdAt))
      .limit(10),

    // Plan distribution
    db
      .select({
        plan: tenants.plan,
        count: sql<number>`count(*)`,
      })
      .from(tenants)
      .groupBy(tenants.plan),

    // Tenant sales summary (top 20 by revenue)
    db
      .select({
        tenantName: tenants.name,
        totalOrders: sql<number>`count(${orders.id})`,
        totalRevenue: sql<string>`COALESCE(SUM(${orders.total}::numeric), 0)`,
      })
      .from(tenants)
      .leftJoin(orders, eq(orders.tenantId, tenants.id))
      .groupBy(tenants.id, tenants.name)
      .orderBy(sql`COALESCE(SUM(${orders.total}::numeric), 0) DESC`)
      .limit(20),
  ])

  // Get customer counts per tenant for the sales summary
  const tenantCustomerCounts = await db
    .select({
      tenantName: tenants.name,
      totalCustomers: sql<number>`count(${customers.id})`,
    })
    .from(tenants)
    .leftJoin(customers, eq(customers.tenantId, tenants.id))
    .groupBy(tenants.id, tenants.name)

  const customerCountMap = new Map(
    tenantCustomerCounts.map(tc => [tc.tenantName, Number(tc.totalCustomers)]),
  )

  const tenantSalesSummary = tenantSalesSummaryResult.map(ts => ({
    tenantName: ts.tenantName,
    totalOrders: Number(ts.totalOrders),
    totalRevenue: ts.totalRevenue,
    totalCustomers: customerCountMap.get(ts.tenantName) ?? 0,
  }))

  return apiSuccess({
    totalTenants: Number(totalTenantsResult[0].count),
    totalOrders: Number(totalOrdersResult[0].count),
    totalRevenue: totalRevenueResult[0].total,
    totalCustomers: Number(totalCustomersResult[0].count),
    recentTenants: recentTenantsResult,
    planDistribution: planDistributionResult.map(pd => ({
      plan: pd.plan || 'basic',
      count: Number(pd.count),
    })),
    tenantSalesSummary,
  })
})
