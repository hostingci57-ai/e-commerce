import { z } from 'zod'
import { banners, bannerImages } from '../../../database/schema'

const imageSchema = z.object({
  languageId: z.number().int().positive(),
  title: z.string().max(255).optional(),
  link: z.string().max(500).optional(),
  image: z.string().min(1).max(500),
  sortOrder: z.number().int().default(0),
})

const createBannerSchema = z.object({
  name: z.string().min(1).max(255),
  status: z.boolean().default(true),
  images: z.array(imageSchema).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createBannerSchema)

  const db = useDB()

  const [banner] = await db
    .insert(banners)
    .values({
      tenantId: tenant.id,
      name: body.name,
      status: body.status,
    })
    .returning()

  if (body.images && body.images.length > 0) {
    await db.insert(bannerImages).values(
      body.images.map((img) => ({
        bannerId: banner.id,
        languageId: img.languageId,
        title: img.title ?? null,
        link: img.link ?? null,
        image: img.image,
        sortOrder: img.sortOrder,
      })),
    )
  }

  return apiSuccess(banner, 'Banner created successfully')
})
