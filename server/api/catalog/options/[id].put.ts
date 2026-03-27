import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { options, optionDescriptions } from '../../../database/schema'

const descriptionSchema = z.object({
  languageId: z.number().int().positive(),
  name: z.string().min(1).max(255),
})

const updateOptionSchema = z.object({
  type: z.string().min(1).max(50).optional(),
  sortOrder: z.number().int().optional(),
  descriptions: z.array(descriptionSchema).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid option ID', 400)

  const body = await validateBody(event, updateOptionSchema)

  const db = useDB()

  const existing = await db
    .select({ id: options.id })
    .from(options)
    .where(and(eq(options.id, id), eq(options.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Option not found', 404)

  const updateData: Record<string, any> = {}
  if (body.type !== undefined) updateData.type = body.type
  if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder

  if (Object.keys(updateData).length > 0) {
    await db.update(options).set(updateData).where(eq(options.id, id))
  }

  if (body.descriptions) {
    await db.delete(optionDescriptions).where(eq(optionDescriptions.optionId, id))
    if (body.descriptions.length > 0) {
      await db.insert(optionDescriptions).values(
        body.descriptions.map((d) => ({
          optionId: id,
          languageId: d.languageId,
          name: d.name,
        })),
      )
    }
  }

  const [updated] = await db.select().from(options).where(eq(options.id, id))

  return apiSuccess(updated, 'Option updated successfully')
})
