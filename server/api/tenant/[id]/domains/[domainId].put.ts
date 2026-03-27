import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { tenants, tenantDomains } from '../../../../database/schema'

const updateDomainSchema = z.object({
  isPrimary: z.boolean().optional(),
  sslEnabled: z.boolean().optional(),
})

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const tenantId = Number(getRouterParam(event, 'id'))
  const domainId = Number(getRouterParam(event, 'domainId'))
  if (!tenantId || isNaN(tenantId)) return apiError('Invalid tenant ID', 400)
  if (!domainId || isNaN(domainId)) return apiError('Invalid domain ID', 400)

  const body = await validateBody(event, updateDomainSchema)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  // Verify domain exists and belongs to this tenant
  const existing = await db
    .select()
    .from(tenantDomains)
    .where(and(eq(tenantDomains.id, domainId), eq(tenantDomains.tenantId, tenantId)))
    .limit(1)

  if (!existing[0]) return apiError('Domain not found', 404)

  // If setting as primary, unset other primaries for this tenant
  if (body.isPrimary) {
    await db
      .update(tenantDomains)
      .set({ isPrimary: false })
      .where(eq(tenantDomains.tenantId, tenantId))
  }

  const [updated] = await db
    .update(tenantDomains)
    .set({
      ...(body.isPrimary !== undefined && { isPrimary: body.isPrimary }),
      ...(body.sslEnabled !== undefined && { sslEnabled: body.sslEnabled }),
    })
    .where(eq(tenantDomains.id, domainId))
    .returning()

  // Invalidate Redis cache for this domain
  const redis = useRedis()
  if (redis) {
    try {
      await redis.del(`tenant:domain:${existing[0].domain}`)
    } catch {
      // Redis unavailable — skip
    }
  }

  return apiSuccess(updated, 'Domain updated successfully')
})
