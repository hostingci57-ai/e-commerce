import { eq } from 'drizzle-orm'
import { tenants, tenantDomains, tenantSettings } from '../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)

  const db = useDB()

  const result = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!result[0]) return apiError('Tenant not found', 404)

  const [domains, settingsData] = await Promise.all([
    db.select().from(tenantDomains).where(eq(tenantDomains.tenantId, id)),
    db.select().from(tenantSettings).where(eq(tenantSettings.tenantId, id)),
  ])

  return apiSuccess({
    ...result[0],
    domains,
    settings: settingsData,
  })
})
