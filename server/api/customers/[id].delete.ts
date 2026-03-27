import { eq, and } from 'drizzle-orm'
import { customers } from '../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid customer ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: customers.id })
    .from(customers)
    .where(and(eq(customers.id, id), eq(customers.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Customer not found', 404)

  await db.delete(customers).where(eq(customers.id, id))

  return apiSuccess(null, 'Customer deleted successfully')
})
