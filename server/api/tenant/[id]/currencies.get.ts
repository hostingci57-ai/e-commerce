import { eq } from 'drizzle-orm'
import { tenants, tenantCurrencies, currencies } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  const data = await db
    .select({
      currencyId: tenantCurrencies.currencyId,
      isDefault: tenantCurrencies.isDefault,
      title: currencies.title,
      code: currencies.code,
      symbolLeft: currencies.symbolLeft,
      symbolRight: currencies.symbolRight,
      decimalPlace: currencies.decimalPlace,
      value: currencies.value,
      status: currencies.status,
    })
    .from(tenantCurrencies)
    .innerJoin(currencies, eq(tenantCurrencies.currencyId, currencies.id))
    .where(eq(tenantCurrencies.tenantId, id))

  return apiSuccess(data)
})
