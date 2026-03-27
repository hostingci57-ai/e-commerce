import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { tenants } from '../../database/schema'

const updateTenantSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  email: z.string().email().max(255).optional(),
  phone: z.string().max(50).nullable().optional(),
  logo: z.string().max(500).nullable().optional(),
  favicon: z.string().max(500).nullable().optional(),
  status: z.boolean().optional(),
  plan: z.enum(['basic', 'standard', 'premium']).optional(),
})

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)

  const body = await validateBody(event, updateTenantSchema)

  const db = useDB()

  // Check existence
  const existing = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!existing[0]) return apiError('Tenant not found', 404)

  const [updated] = await db
    .update(tenants)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(tenants.id, id))
    .returning()

  return apiSuccess(updated, 'Tenant updated successfully')
})
