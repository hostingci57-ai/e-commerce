import { eq } from 'drizzle-orm'
import { tenants, tenantLanguages, languages } from '../../../database/schema'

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
      languageId: tenantLanguages.languageId,
      isDefault: tenantLanguages.isDefault,
      name: languages.name,
      code: languages.code,
      nativeName: languages.nativeName,
      locale: languages.locale,
      image: languages.image,
      sortOrder: languages.sortOrder,
      status: languages.status,
    })
    .from(tenantLanguages)
    .innerJoin(languages, eq(tenantLanguages.languageId, languages.id))
    .where(eq(tenantLanguages.tenantId, id))

  return apiSuccess(data)
})
