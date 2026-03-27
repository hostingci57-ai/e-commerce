import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { tenants, tenantDomains } from '../../database/schema'

const createTenantSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  email: z.string().email().max(255),
  phone: z.string().max(50).optional(),
  plan: z.enum(['basic', 'pro', 'enterprise']).default('basic'),
  domain: z.string().max(255).optional(),
})

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const body = await validateBody(event, createTenantSchema)

  const db = useDB()

  // Check slug uniqueness
  const existingSlug = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.slug, body.slug))
    .limit(1)

  if (existingSlug.length > 0) {
    return apiError('Slug already in use', 409)
  }

  // Create tenant
  const [tenant] = await db
    .insert(tenants)
    .values({
      name: body.name,
      slug: body.slug,
      email: body.email,
      phone: body.phone ?? null,
      plan: body.plan,
      status: true,
    })
    .returning()

  // Create domain if provided
  if (body.domain) {
    await db.insert(tenantDomains).values({
      tenantId: tenant.id,
      domain: body.domain,
      isPrimary: true,
    })
  }

  return apiSuccess(tenant, 'Tenant created successfully')
})
