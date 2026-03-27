import { eq, and, isNull, or } from 'drizzle-orm'
import { z } from 'zod'
import { translations } from '../../database/schema'

const querySchema = z.object({
  languageId: z.coerce.number().int().positive(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()

  // Get translations: tenant-specific override first, fallback to global (tenantId=null)
  const result = await db
    .select({
      key: translations.key,
      value: translations.value,
      tenantId: translations.tenantId,
    })
    .from(translations)
    .where(
      and(
        eq(translations.languageId, query.languageId),
        or(eq(translations.tenantId, tenant.id), isNull(translations.tenantId)),
      ),
    )

  // Build key-value map: tenant-specific overrides global
  const messages: Record<string, string> = {}
  const globalMessages: Record<string, string> = {}

  for (const row of result) {
    if (row.tenantId === null) {
      globalMessages[row.key] = row.value
    } else {
      messages[row.key] = row.value
    }
  }

  // Merge: global first, then tenant overrides
  const merged = { ...globalMessages, ...messages }

  return apiSuccess(merged)
})
