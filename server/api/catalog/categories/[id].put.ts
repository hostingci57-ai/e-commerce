import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { categories, categoryDescriptions } from '../../../database/schema'

const descriptionSchema = z.object({
  languageId: z.number().int().positive(),
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  metaTitle: z.string().max(255).optional(),
  metaDescription: z.string().optional(),
  metaKeyword: z.string().max(255).optional(),
  slug: z.string().max(255).optional(),
})

const updateCategorySchema = z.object({
  parentId: z.number().int().positive().nullable().optional(),
  image: z.string().max(500).nullable().optional(),
  sortOrder: z.number().int().optional(),
  status: z.boolean().optional(),
  descriptions: z.array(descriptionSchema).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid category ID', 400)

  const body = await validateBody(event, updateCategorySchema)

  const db = useDB()

  const existing = await db
    .select({ id: categories.id })
    .from(categories)
    .where(and(eq(categories.id, id), eq(categories.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Category not found', 404)

  const updateData: Record<string, any> = { updatedAt: new Date() }
  if (body.parentId !== undefined) updateData.parentId = body.parentId
  if (body.image !== undefined) updateData.image = body.image
  if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder
  if (body.status !== undefined) updateData.status = body.status

  const [updated] = await db
    .update(categories)
    .set(updateData)
    .where(eq(categories.id, id))
    .returning()

  // Replace descriptions if provided
  if (body.descriptions) {
    await db.delete(categoryDescriptions).where(eq(categoryDescriptions.categoryId, id))
    if (body.descriptions.length > 0) {
      await db.insert(categoryDescriptions).values(
        body.descriptions.map((d) => ({
          categoryId: id,
          languageId: d.languageId,
          name: d.name,
          description: d.description ?? null,
          metaTitle: d.metaTitle ?? null,
          metaDescription: d.metaDescription ?? null,
          metaKeyword: d.metaKeyword ?? null,
          slug: d.slug ?? null,
        })),
      )
    }
  }

  return apiSuccess(updated, 'Category updated successfully')
})
