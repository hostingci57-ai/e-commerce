import { eq, and } from 'drizzle-orm'
import { options } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid option ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: options.id })
    .from(options)
    .where(and(eq(options.id, id), eq(options.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Option not found', 404)

  // Cascade deletes handle descriptions, values, etc.
  await db.delete(options).where(eq(options.id, id))

  return apiSuccess(null, 'Option deleted successfully')
})
