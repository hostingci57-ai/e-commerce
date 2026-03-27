import { eq, and } from 'drizzle-orm'
import { tenants, tenantCurrencies } from '../../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  const currId = Number(getRouterParam(event, 'currId'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)
  if (!currId || isNaN(currId)) return apiError('Invalid currency ID', 400)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  // Check if currency is assigned
  const existing = await db
    .select({ currencyId: tenantCurrencies.currencyId, isDefault: tenantCurrencies.isDefault })
    .from(tenantCurrencies)
    .where(
      and(
        eq(tenantCurrencies.tenantId, id),
        eq(tenantCurrencies.currencyId, currId),
      ),
    )
    .limit(1)

  if (!existing[0]) return apiError('Currency not assigned to this tenant', 404)

  // Don't allow removing the default currency if it's the only one
  if (existing[0].isDefault) {
    const count = await db
      .select({ currencyId: tenantCurrencies.currencyId })
      .from(tenantCurrencies)
      .where(eq(tenantCurrencies.tenantId, id))

    if (count.length <= 1) {
      return apiError('Cannot remove the last remaining currency', 400)
    }
  }

  await db
    .delete(tenantCurrencies)
    .where(
      and(
        eq(tenantCurrencies.tenantId, id),
        eq(tenantCurrencies.currencyId, currId),
      ),
    )

  return apiSuccess({ tenantId: id, currencyId: currId }, 'Currency removed successfully')
})
