import { z } from 'zod'
import { attributes, attributeDescriptions } from '../../../database/schema'

const descriptionSchema = z.object({
  languageId: z.number().int().positive(),
  name: z.string().min(1).max(255),
})

const createAttributeSchema = z.object({
  attributeGroupId: z.number().int().positive(),
  sortOrder: z.number().int().default(0),
  descriptions: z.array(descriptionSchema).min(1),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createAttributeSchema)

  const db = useDB()

  const [attribute] = await db
    .insert(attributes)
    .values({
      tenantId: tenant.id,
      attributeGroupId: body.attributeGroupId,
      sortOrder: body.sortOrder,
    })
    .returning()

  await db.insert(attributeDescriptions).values(
    body.descriptions.map((d) => ({
      attributeId: attribute.id,
      languageId: d.languageId,
      name: d.name,
    })),
  )

  return apiSuccess(attribute, 'Attribute created successfully')
})
