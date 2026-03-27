import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { manufacturers } from '../../../database/schema'

const updateManufacturerSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  image: z.string().max(500).nullable().optional(),
  sortOrder: z.number().int().optional(),
  status: z.boolean().optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid manufacturer ID', 400)

  const body = await validateBody(event, updateManufacturerSchema)

  const db = useDB()

  const existing = await db
    .select({ id: manufacturers.id })
    .from(manufacturers)
    .where(and(eq(manufacturers.id, id), eq(manufacturers.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Manufacturer not found', 404)

  const [updated] = await db
    .update(manufacturers)
    .set(body)
    .where(eq(manufacturers.id, id))
    .returning()

  return apiSuccess(updated, 'Manufacturer updated successfully')
})
