import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { tenants, tenantDomains } from '../../../../database/schema'

const domainRegex = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/

const addDomainSchema = z.object({
  domain: z.string().min(1).max(255).regex(domainRegex, 'Invalid domain format'),
  isPrimary: z.boolean().default(false),
  sslEnabled: z.boolean().default(false),
})

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const tenantId = Number(getRouterParam(event, 'id'))
  if (!tenantId || isNaN(tenantId)) return apiError('Invalid tenant ID', 400)

  const body = await validateBody(event, addDomainSchema)

  const db = useDB()

  // Verify tenant exists
  const tenant = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1)

  if (!tenant[0]) return apiError('Tenant not found', 404)

  // Check domain uniqueness (across all tenants)
  const existingDomain = await db
    .select({ id: tenantDomains.id })
    .from(tenantDomains)
    .where(eq(tenantDomains.domain, body.domain))
    .limit(1)

  if (existingDomain[0]) return apiError('Domain already in use', 409)

  // If this domain is set as primary, unset other primaries for this tenant
  if (body.isPrimary) {
    await db
      .update(tenantDomains)
      .set({ isPrimary: false })
      .where(eq(tenantDomains.tenantId, tenantId))
  }

  const [domain] = await db
    .insert(tenantDomains)
    .values({
      tenantId,
      domain: body.domain,
      isPrimary: body.isPrimary,
      sslEnabled: body.sslEnabled,
    })
    .returning()

  // Invalidate Redis cache for this domain
  const redis = useRedis()
  if (redis) {
    try {
      await redis.del(`tenant:domain:${body.domain}`)
    } catch {
      // Redis unavailable — skip
    }
  }

  return apiSuccess(domain, 'Domain added successfully')
})
