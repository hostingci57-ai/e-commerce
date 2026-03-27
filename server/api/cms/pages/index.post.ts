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

const createPageSchema = z.object({
  sortOrder: z.number().int().default(0),
  status: z.boolean().default(true),
  descriptions: z.array(descriptionSchema).min(1),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createPageSchema)

  const db = useDB()

  const [page] = await db
    .insert(pages)
    .values({
      tenantId: tenant.id,
      sortOrder: body.sortOrder,
      status: body.status,
    })
    .returning()

  await db.insert(pageDescriptions).values(
    body.descriptions.map((d) => ({
      pageId: page.id,
      languageId: d.languageId,
      title: d.title,
      content: d.content ?? null,
      metaTitle: d.metaTitle ?? null,
      metaDescription: d.metaDescription ?? null,
      slug: d.slug ?? null,
    })),
  )

  return apiSuccess(page, 'Page created successfully')
})
