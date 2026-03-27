import { eq, and } from 'drizzle-orm'
import { customerAddresses } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid address ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: customerAddresses.id })
    .from(customerAddresses)
    .where(
      and(
        eq(customerAddresses.id, id),
        eq(customerAddresses.customerId, session.customerId),
        eq(customerAddresses.tenantId, tenant.id),
      ),
    )
    .limit(1)

  if (!existing[0]) return apiError('Address not found', 404)

  await db.delete(customerAddresses).where(eq(customerAddresses.id, id))

  return apiSuccess(null, 'Address deleted successfully')
})
