import { eq, and, sql } from 'drizzle-orm'
import { z } from 'zod'
import { options, optionDescriptions, optionValues, optionValueDescriptions } from '../../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  languageId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const where = eq(options.tenantId, tenant.id)

  const [data, countResult] = await Promise.all([
    db
      .select({
        id: options.id,
        type: options.type,
        sortOrder: options.sortOrder,
        name: optionDescriptions.name,
      })
      .from(options)
      .leftJoin(
        optionDescriptions,
        and(
          eq(optionDescriptions.optionId, options.id),
          query.languageId
            ? eq(optionDescriptions.languageId, query.languageId)
            : sql`TRUE`,
        ),
      )
      .where(where)
      .orderBy(options.sortOrder)
      .limit(query.limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(options).where(where),
  ])

  // Fetch option values for each option
  const optionIds = data.map((o) => o.id)
  let values: any[] = []
  if (optionIds.length > 0) {
    values = await db
      .select({
        id: optionValues.id,
        optionId: optionValues.optionId,
        image: optionValues.image,
        sortOrder: optionValues.sortOrder,
        name: optionValueDescriptions.name,
      })
      .from(optionValues)
      .leftJoin(
        optionValueDescriptions,
        and(
          eq(optionValueDescriptions.optionValueId, optionValues.id),
          query.languageId
            ? eq(optionValueDescriptions.languageId, query.languageId)
            : sql`TRUE`,
        ),
      )
      .where(sql`${optionValues.optionId} IN (${sql.join(optionIds.map((id) => sql`${id}`), sql`, `)})`)
      .orderBy(optionValues.sortOrder)
  }

  const items = data.map((opt) => ({
    ...opt,
    values: values.filter((v) => v.optionId === opt.id),
  }))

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
