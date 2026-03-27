import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { tenants, tenantSettings } from '../../../database/schema'

const updateSettingsSchema = z.object({
  settings: z.array(
    z.object({
      key: z.string().min(1).max(255),
      value: z.string().nullable(),
      group: z.string().max(100).default('general'),
    }),
  ).min(1),
})

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)

  const body = await validateBody(event, updateSettingsSchema)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  // Upsert each setting (update if exists, insert if not)
  const pool = usePool()
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    for (const setting of body.settings) {
      // Try to update first
      const updateResult = await client.query(
        `UPDATE tenant_settings SET value = $1, "group" = $2 WHERE tenant_id = $3 AND key = $4`,
        [setting.value, setting.group, id, setting.key],
      )

      // If no row updated, insert
      if (updateResult.rowCount === 0) {
        await client.query(
          `INSERT INTO tenant_settings (tenant_id, key, value, "group") VALUES ($1, $2, $3, $4)`,
          [id, setting.key, setting.value, setting.group],
        )
      }
    }

    await client.query('COMMIT')

    return apiSuccess({ updated: body.settings.length }, 'Settings updated successfully')
  } catch (err: any) {
    await client.query('ROLLBACK')
    console.error('[tenant:settings:update] Transaction failed:', err)
    return apiError(`Failed to update settings: ${err.message}`, 500)
  } finally {
    client.release()
  }
})
