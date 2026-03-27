import { eq, and, sql } from 'drizzle-orm'
import { z } from 'zod'
import { banners, bannerImages } from '../../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  languageId: z.coerce.number().int().positive().optional(),
  status: z.enum(['true', 'false']).optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = [eq(banners.tenantId, tenant.id)]
  if (query.status !== undefined) {
    conditions.push(eq(banners.status, query.status === 'true'))
  }

  const where = and(...conditions)

  const [data, countResult] = await Promise.all([
    db.select().from(banners).where(where).limit(query.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(banners).where(where),
  ])

  // Fetch images for each banner
  const items = await Promise.all(
    data.map(async (banner) => {
      const imgConditions = [eq(bannerImages.bannerId, banner.id)]
      if (query.languageId) {
        imgConditions.push(eq(bannerImages.languageId, query.languageId))
      }
      const images = await db
        .select()
        .from(bannerImages)
        .where(and(...imgConditions))
        .orderBy(bannerImages.sortOrder)

      return { ...banner, images }
    }),
  )

  return apiSuccess({
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total: Number(countResult[0].count),
      totalPages: Math.ceil(Number(countResult[0].count) / query.limit),
    },
  })
})
