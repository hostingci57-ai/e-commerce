import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { attributes, attributeDescriptions } from '../../../database/schema'

const descriptionSchema = z.object({
  languageId: z.number().int().positive(),
  name: z.string().min(1).max(255),
})

const updateAttributeSchema = z.object({
  attributeGroupId: z.number().int().positive().optional(),
  sortOrder: z.number().int().optional(),
  descriptions: z.array(descriptionSchema).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid attribute ID', 400)

  const body = await validateBody(event, updateAttributeSchema)

  const db = useDB()

  const existing = await db
    .select({ id: attributes.id })
    .from(attributes)
    .where(and(eq(attributes.id, id), eq(attributes.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Attribute not found', 404)

  const updateData: Record<string, any> = {}
  if (body.attributeGroupId !== undefined) updateData.attributeGroupId = body.attributeGroupId
  if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder

  if (Object.keys(updateData).length > 0) {
    await db.update(attributes).set(updateData).where(eq(attributes.id, id))
  }

  if (body.descriptions) {
    await db.delete(attributeDescriptions).where(eq(attributeDescriptions.attributeId, id))
    if (body.descriptions.length > 0) {
      await db.insert(attributeDescriptions).values(
        body.descriptions.map((d) => ({
          attributeId: id,
          languageId: d.languageId,
          name: d.name,
        })),
      )
    }
  }

  const [updated] = await db.select().from(attributes).where(eq(attributes.id, id))

  return apiSuccess(updated, 'Attribute updated successfully')
})
