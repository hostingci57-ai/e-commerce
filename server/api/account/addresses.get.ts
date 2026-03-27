import { eq, and } from 'drizzle-orm'
import { customerAddresses } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const db = useDB()

  const addresses = await db
    .select()
    .from(customerAddresses)
    .where(
      and(
        eq(customerAddresses.customerId, session.customerId),
        eq(customerAddresses.tenantId, tenant.id),
      ),
    )
    .orderBy(customerAddresses.isDefault)

  return apiSuccess(addresses)
})
