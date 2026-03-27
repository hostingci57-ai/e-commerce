import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { tenants, tenantCurrencies, currencies } from '../../../database/schema'

const addCurrencySchema = z.object({
  currencyId: z.number().int().positive(),
  isDefault: z.boolean().default(false),
})

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)

  const body = await validateBody(event, addCurrencySchema)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  // Verify currency exists
  const curr = await db
    .select({ id: currencies.id })
    .from(currencies)
    .where(eq(currencies.id, body.currencyId))
    .limit(1)

  if (!curr[0]) return apiError('Currency not found', 404)

  // Check if already assigned
  const existing = await db
    .select({ tenantId: tenantCurrencies.tenantId })
    .from(tenantCurrencies)
    .where(
      and(
        eq(tenantCurrencies.tenantId, id),
        eq(tenantCurrencies.currencyId, body.currencyId),
      ),
    )
    .limit(1)

  if (existing[0]) return apiError('Currency already assigned to this tenant', 409)

  // If setting as default, unset other defaults first
  if (body.isDefault) {
    await db
      .update(tenantCurrencies)
      .set({ isDefault: false })
      .where(eq(tenantCurrencies.tenantId, id))
  }

  await db.insert(tenantCurrencies).values({
    tenantId: id,
    currencyId: body.currencyId,
    isDefault: body.isDefault,
  })

  return apiSuccess({ tenantId: id, currencyId: body.currencyId }, 'Currency added successfully')
})
