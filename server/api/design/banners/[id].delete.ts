import { eq, and } from 'drizzle-orm'
import { banners } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid banner ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: banners.id })
    .from(banners)
    .where(and(eq(banners.id, id), eq(banners.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Banner not found', 404)

  await db.delete(banners).where(eq(banners.id, id))

  return apiSuccess(null, 'Banner deleted successfully')
})
