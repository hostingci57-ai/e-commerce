import { eq } from 'drizzle-orm'
import { tenants, tenantDomains } from '../../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const tenantId = Number(getRouterParam(event, 'id'))
  if (!tenantId || isNaN(tenantId)) return apiError('Invalid tenant ID', 400)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  const domains = await db
    .select()
    .from(tenantDomains)
    .where(eq(tenantDomains.tenantId, tenantId))

  return apiSuccess(domains)
})
