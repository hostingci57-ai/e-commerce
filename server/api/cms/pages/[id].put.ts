import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { pages, pageDescriptions } from '../../../database/schema'

const descriptionSchema = z.object({
  languageId: z.number().int().positive(),
  title: z.string().min(1).max(255),
  content: z.string().optional(),
  metaTitle: z.string().max(255).optional(),
  metaDescription: z.string().optional(),
  slug: z.string().max(255).optional(),
})

const updatePageSchema = z.object({
  sortOrder: z.number().int().optional(),
  status: z.boolean().optional(),
  descriptions: z.array(descriptionSchema).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid page ID', 400)

  const body = await validateBody(event, updatePageSchema)

  const db = useDB()

  const existing = await db
    .select({ id: pages.id })
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Page not found', 404)

  const updateData: Record<string, any> = {}
  if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder
  if (body.status !== undefined) updateData.status = body.status

  if (Object.keys(updateData).length > 0) {
    await db.update(pages).set(updateData).where(eq(pages.id, id))
  }

  if (body.descriptions) {
    await db.delete(pageDescriptions).where(eq(pageDescriptions.pageId, id))
    if (body.descriptions.length > 0) {
      await db.insert(pageDescriptions).values(
        body.descriptions.map((d) => ({
          pageId: id,
          languageId: d.languageId,
          title: d.title,
          content: d.content ?? null,
          metaTitle: d.metaTitle ?? null,
          metaDescription: d.metaDescription ?? null,
          slug: d.slug ?? null,
        })),
      )
    }
  }

  const [updated] = await db.select().from(pages).where(eq(pages.id, id))

  return apiSuccess(updated, 'Page updated successfully')
})
