import { eq, and } from 'drizzle-orm'
import { attributes } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid attribute ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: attributes.id })
    .from(attributes)
    .where(and(eq(attributes.id, id), eq(attributes.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Attribute not found', 404)

  await db.delete(attributes).where(eq(attributes.id, id))

  return apiSuccess(null, 'Attribute deleted successfully')
})
