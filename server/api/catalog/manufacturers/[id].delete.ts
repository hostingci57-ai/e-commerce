import { eq, and } from 'drizzle-orm'
import { manufacturers } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid manufacturer ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: manufacturers.id })
    .from(manufacturers)
    .where(and(eq(manufacturers.id, id), eq(manufacturers.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Manufacturer not found', 404)

  await db.delete(manufacturers).where(eq(manufacturers.id, id))

  return apiSuccess(null, 'Manufacturer deleted successfully')
})
