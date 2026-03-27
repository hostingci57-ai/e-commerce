import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { customerAddresses } from '../../../database/schema'

const updateAddressSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  company: z.string().max(255).nullable().optional(),
  address1: z.string().min(1).max(255).optional(),
  address2: z.string().max(255).nullable().optional(),
  city: z.string().min(1).max(100).optional(),
  postcode: z.string().max(20).nullable().optional(),
  countryId: z.number().int().positive().nullable().optional(),
  zoneId: z.number().int().positive().nullable().optional(),
  isDefault: z.boolean().optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid address ID', 400)

  const body = await validateBody(event, updateAddressSchema)

  const db = useDB()

  const existing = await db
    .select({ id: customerAddresses.id })
    .from(customerAddresses)
    .where(
      and(
        eq(customerAddresses.id, id),
        eq(customerAddresses.customerId, session.customerId),
        eq(customerAddresses.tenantId, tenant.id),
      ),
    )
    .limit(1)

  if (!existing[0]) return apiError('Address not found', 404)

  // If setting as default, unset other defaults
  if (body.isDefault) {
    await db
      .update(customerAddresses)
      .set({ isDefault: false })
      .where(
        and(
          eq(customerAddresses.customerId, session.customerId),
          eq(customerAddresses.tenantId, tenant.id),
        ),
      )
  }

  const [updated] = await db
    .update(customerAddresses)
    .set(body)
    .where(eq(customerAddresses.id, id))
    .returning()

  return apiSuccess(updated, 'Address updated successfully')
})
