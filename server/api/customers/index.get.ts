import { eq, and, sql, like, desc } from 'drizzle-orm'
import { z } from 'zod'
import { customers } from '../../database/schema'

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  status: z.enum(['true', 'false']).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const query = validateQuery(event, querySchema)
  const db = useDB()
  const offset = (query.page - 1) * query.limit

  const conditions = [eq(customers.tenantId, tenant.id)]

  if (query.status !== undefined) {
    conditions.push(eq(customers.status, query.status === 'true'))
  }

  if (query.search) {
    conditions.push(
      sql`(${customers.email} ILIKE ${'%' + query.search + '%'} OR ${customers.firstName} ILIKE ${'%' + query.search + '%'} OR ${customers.lastName} ILIKE ${'%' + query.search + '%'})`,
    )
  }

  const where = and(...conditions)

  const [data, countResult] = await Promise.all([
    db
      .select({
        id: customers.id,
        email: customers.email,
        firstName: customers.firstName,
        lastName: customers.lastName,
        phone: customers.phone,
        status: customers.status,
        emailVerified: customers.emailVerified,
        newsletter: customers.newsletter,
        lastLoginAt: customers.lastLoginAt,
        createdAt: customers.createdAt,
      })
      .from(customers)
      .where(where)
      .orderBy(desc(customers.createdAt))
      .limit(query.limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(customers).where(where),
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
