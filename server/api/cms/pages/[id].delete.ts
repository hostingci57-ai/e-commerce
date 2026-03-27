import { eq, and } from 'drizzle-orm'
import { pages } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid page ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: pages.id })
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Page not found', 404)

  await db.delete(pages).where(eq(pages.id, id))

  return apiSuccess(null, 'Page deleted successfully')
})
