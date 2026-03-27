import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { settings } from '../../database/schema'

const settingEntrySchema = z.object({
  key: z.string().min(1).max(255),
  value: z.any(),
  group: z.string().min(1).max(100),
})

const updateSettingsSchema = z.object({
  settings: z.array(settingEntrySchema).min(1),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, updateSettingsSchema)

  const db = useDB()

  for (const entry of body.settings) {
    const serialized = typeof entry.value === 'object'
    const value = serialized ? JSON.stringify(entry.value) : String(entry.value)

    // Upsert: check if exists
    const existing = await db
      .select({ id: settings.id })
      .from(settings)
      .where(
        and(
          eq(settings.tenantId, tenant.id),
          eq(settings.group, entry.group),
          eq(settings.key, entry.key),
        ),
      )
      .limit(1)

    if (existing[0]) {
      await db
        .update(settings)
        .set({ value, serialized })
        .where(eq(settings.id, existing[0].id))
    } else {
      await db.insert(settings).values({
        tenantId: tenant.id,
        group: entry.group,
        key: entry.key,
        value,
        serialized,
      })
    }
  }

  return apiSuccess(null, 'Settings updated successfully')
})
