import { eq } from 'drizzle-orm'
import { tenants, tenantSettings } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  const settingsData = await db
    .select()
    .from(tenantSettings)
    .where(eq(tenantSettings.tenantId, id))

  // Return as key-value object grouped by group
  const grouped: Record<string, Record<string, any>> = {}
  const flat: Record<string, any> = {}

  for (const s of settingsData) {
    flat[s.key] = s.value
    const group = s.group || 'general'
    if (!grouped[group]) grouped[group] = {}
    grouped[group][s.key] = s.value
  }

  return apiSuccess({
    flat,
    grouped,
    raw: settingsData,
  })
})
