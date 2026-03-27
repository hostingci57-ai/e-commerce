import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { settings } from '../../database/schema'

const querySchema = z.object({
  group: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()

  const conditions = [eq(settings.tenantId, tenant.id)]
  if (query.group) {
    conditions.push(eq(settings.group, query.group))
  }

  const data = await db
    .select()
    .from(settings)
    .where(and(...conditions))

  // Build grouped settings object
  const grouped: Record<string, Record<string, any>> = {}
  for (const setting of data) {
    if (!grouped[setting.group]) grouped[setting.group] = {}
    let value: any = setting.value
    if (setting.serialized && value) {
      try { value = JSON.parse(value) } catch { /* keep as string */ }
    }
    grouped[setting.group][setting.key] = value
  }

  return apiSuccess(grouped)
})
