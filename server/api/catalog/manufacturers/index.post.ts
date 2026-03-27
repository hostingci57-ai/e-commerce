import { z } from 'zod'
import { manufacturers } from '../../../database/schema'

const createManufacturerSchema = z.object({
  name: z.string().min(1).max(255),
  image: z.string().max(500).optional(),
  sortOrder: z.number().int().default(0),
  status: z.boolean().default(true),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createManufacturerSchema)

  const db = useDB()

  const [manufacturer] = await db
    .insert(manufacturers)
    .values({
      tenantId: tenant.id,
      name: body.name,
      image: body.image ?? null,
      sortOrder: body.sortOrder,
      status: body.status,
    })
    .returning()

  return apiSuccess(manufacturer, 'Manufacturer created successfully')
})
