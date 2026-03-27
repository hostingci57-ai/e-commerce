import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { banners, bannerImages } from '../../../database/schema'

const imageSchema = z.object({
  languageId: z.number().int().positive(),
  title: z.string().max(255).optional(),
  link: z.string().max(500).optional(),
  image: z.string().min(1).max(500),
  sortOrder: z.number().int().default(0),
})

const updateBannerSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  status: z.boolean().optional(),
  images: z.array(imageSchema).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid banner ID', 400)

  const body = await validateBody(event, updateBannerSchema)

  const db = useDB()

  const existing = await db
    .select({ id: banners.id })
    .from(banners)
    .where(and(eq(banners.id, id), eq(banners.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Banner not found', 404)

  const updateData: Record<string, any> = {}
  if (body.name !== undefined) updateData.name = body.name
  if (body.status !== undefined) updateData.status = body.status

  if (Object.keys(updateData).length > 0) {
    await db.update(banners).set(updateData).where(eq(banners.id, id))
  }

  if (body.images) {
    await db.delete(bannerImages).where(eq(bannerImages.bannerId, id))
    if (body.images.length > 0) {
      await db.insert(bannerImages).values(
        body.images.map((img) => ({
          bannerId: id,
          languageId: img.languageId,
          title: img.title ?? null,
          link: img.link ?? null,
          image: img.image,
          sortOrder: img.sortOrder,
        })),
      )
    }
  }

  const [updated] = await db.select().from(banners).where(eq(banners.id, id))

  return apiSuccess(updated, 'Banner updated successfully')
})
