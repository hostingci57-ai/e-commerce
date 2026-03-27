import { eq, and } from 'drizzle-orm'
import { tenants, tenantLanguages } from '../../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  const langId = Number(getRouterParam(event, 'langId'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)
  if (!langId || isNaN(langId)) return apiError('Invalid language ID', 400)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  // Check if language is assigned
  const existing = await db
    .select({ languageId: tenantLanguages.languageId, isDefault: tenantLanguages.isDefault })
    .from(tenantLanguages)
    .where(
      and(
        eq(tenantLanguages.tenantId, id),
        eq(tenantLanguages.languageId, langId),
      ),
    )
    .limit(1)

  if (!existing[0]) return apiError('Language not assigned to this tenant', 404)

  // Don't allow removing the default language if it's the only one
  if (existing[0].isDefault) {
    const count = await db
      .select({ languageId: tenantLanguages.languageId })
      .from(tenantLanguages)
      .where(eq(tenantLanguages.tenantId, id))

    if (count.length <= 1) {
      return apiError('Cannot remove the last remaining language', 400)
    }
  }

  await db
    .delete(tenantLanguages)
    .where(
      and(
        eq(tenantLanguages.tenantId, id),
        eq(tenantLanguages.languageId, langId),
      ),
    )

  return apiSuccess({ tenantId: id, languageId: langId }, 'Language removed successfully')
})
