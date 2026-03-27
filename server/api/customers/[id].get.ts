import { eq, and } from 'drizzle-orm'
import { customers, customerAddresses, orders } from '../../database/schema'
import { sql } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid customer ID', 400)

  const db = useDB()

  const result = await db
    .select({
      id: customers.id,
      email: customers.email,
      firstName: customers.firstName,
      lastName: customers.lastName,
      phone: customers.phone,
      status: customers.status,
      emailVerified: customers.emailVerified,
      newsletter: customers.newsletter,
      customerGroupId: customers.customerGroupId,
      lastLoginAt: customers.lastLoginAt,
      createdAt: customers.createdAt,
      ip: customers.ip,
    })
    .from(customers)
    .where(and(eq(customers.id, id), eq(customers.tenantId, tenant.id)))
    .limit(1)

  if (!result[0]) return apiError('Customer not found', 404)

  // Get addresses and order count
  const [addresses, orderCount] = await Promise.all([
    db.select().from(customerAddresses).where(eq(customerAddresses.customerId, id)),
    db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(and(eq(orders.customerId, id), eq(orders.tenantId, tenant.id))),
  ])

  return apiSuccess({
    ...result[0],
    addresses,
    orderCount: Number(orderCount[0].count),
  })
})
