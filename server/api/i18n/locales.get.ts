import { eq } from 'drizzle-orm'
import { tenantLanguages, languages } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const db = useDB()

  const result = await db
    .select({
      languageId: languages.id,
      name: languages.name,
      code: languages.code,
      nativeName: languages.nativeName,
      locale: languages.locale,
      image: languages.image,
      isDefault: tenantLanguages.isDefault,
    })
    .from(tenantLanguages)
    .innerJoin(languages, eq(tenantLanguages.languageId, languages.id))
    .where(eq(tenantLanguages.tenantId, tenant.id))
    .orderBy(languages.sortOrder)

  return apiSuccess(result)
})
