import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { tenants, tenantLanguages, languages } from '../../../database/schema'

const addLanguageSchema = z.object({
  languageId: z.number().int().positive(),
  isDefault: z.boolean().default(false),
})

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)

  const body = await validateBody(event, addLanguageSchema)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  // Verify language exists and is active
  const lang = await db
    .select({ id: languages.id })
    .from(languages)
    .where(eq(languages.id, body.languageId))
    .limit(1)

  if (!lang[0]) return apiError('Language not found', 404)

  // Check if already assigned
  const existing = await db
    .select({ tenantId: tenantLanguages.tenantId })
    .from(tenantLanguages)
    .where(
      and(
        eq(tenantLanguages.tenantId, id),
        eq(tenantLanguages.languageId, body.languageId),
      ),
    )
    .limit(1)

  if (existing[0]) return apiError('Language already assigned to this tenant', 409)

  // If setting as default, unset other defaults first
  if (body.isDefault) {
    await db
      .update(tenantLanguages)
      .set({ isDefault: false })
      .where(eq(tenantLanguages.tenantId, id))
  }

  await db.insert(tenantLanguages).values({
    tenantId: id,
    languageId: body.languageId,
    isDefault: body.isDefault,
  })

  return apiSuccess({ tenantId: id, languageId: body.languageId }, 'Language added successfully')
})
