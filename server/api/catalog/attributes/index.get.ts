import { eq, and, sql } from 'drizzle-orm'
import { z } from 'zod'
import {
  attributes,
  attributeDescriptions,
  attributeGroups,
  attributeGroupDescriptions,
} from '../../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  languageId: z.coerce.number().int().positive().optional(),
  groupId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = [eq(attributes.tenantId, tenant.id)]
  if (query.groupId) {
    conditions.push(eq(attributes.attributeGroupId, query.groupId))
  }

  const where = and(...conditions)

  const [data, countResult] = await Promise.all([
    db
      .select({
        id: attributes.id,
        attributeGroupId: attributes.attributeGroupId,
        sortOrder: attributes.sortOrder,
        name: attributeDescriptions.name,
        languageId: attributeDescriptions.languageId,
      })
      .from(attributes)
      .leftJoin(
        attributeDescriptions,
        and(
          eq(attributeDescriptions.attributeId, attributes.id),
          query.languageId
            ? eq(attributeDescriptions.languageId, query.languageId)
            : sql`TRUE`,
        ),
      )
      .where(where)
      .orderBy(attributes.sortOrder)
      .limit(query.limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(attributes).where(where),
  ])

  return apiSuccess({
    items: data,
    pagination: {
      page: query.page,
      limit: query.limit,
      total: Number(countResult[0].count),
      totalPages: Math.ceil(Number(countResult[0].count) / query.limit),
    },
  })
})
