import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { customerAddresses } from '../../database/schema'

const createAddressSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  company: z.string().max(255).optional(),
  address1: z.string().min(1).max(255),
  address2: z.string().max(255).optional(),
  city: z.string().min(1).max(100),
  postcode: z.string().max(20).optional(),
  countryId: z.number().int().positive().optional(),
  zoneId: z.number().int().positive().optional(),
  isDefault: z.boolean().default(false),
})

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createAddressSchema)

  const db = useDB()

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

  const [address] = await db
    .insert(customerAddresses)
    .values({
      customerId: session.customerId,
      tenantId: tenant.id,
      firstName: body.firstName,
      lastName: body.lastName,
      company: body.company ?? null,
      address1: body.address1,
      address2: body.address2 ?? null,
      city: body.city,
      postcode: body.postcode ?? null,
      countryId: body.countryId ?? null,
      zoneId: body.zoneId ?? null,
      isDefault: body.isDefault,
    })
    .returning()

  return apiSuccess(address, 'Address added successfully')
})
