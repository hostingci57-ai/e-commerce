import { eq } from 'drizzle-orm'
import { z } from 'zod'
import {
  tenants,
  tenantDomains,
  tenantSettings,
  tenantLanguages,
  tenantCurrencies,
  users,
  userGroups,
  languages,
  currencies,
} from '../../database/schema'

const domainRegex = /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/

const createTenantSchema = z.object({
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  email: z.string().email().max(255),
  phone: z.string().max(50).optional(),
  plan: z.enum(['basic', 'standard', 'premium']).default('basic'),
  domain: z.string().min(1).max(255).regex(domainRegex, 'Invalid domain format'),
  status: z.boolean().default(true),
  // Admin user fields
  adminEmail: z.string().email().max(255),
  adminPassword: z.string().min(8).max(128),
  adminFirstName: z.string().max(100).optional(),
  adminLastName: z.string().max(100).optional(),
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

  // Check domain uniqueness
  const existingDomain = await db
    .select({ id: tenantDomains.id })
    .from(tenantDomains)
    .where(eq(tenantDomains.domain, body.domain))
    .limit(1)

  if (existingDomain.length > 0) {
    return apiError('Domain already in use', 409)
  }

  // Use raw pool for transaction (multiple inserts must be atomic)
  const pool = usePool()
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // a) Create tenant
    const tenantResult = await client.query(
      `INSERT INTO tenants (name, slug, email, phone, plan, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())
       RETURNING *`,
      [body.name, body.slug, body.email, body.phone ?? null, body.plan],
    )
    const tenant = tenantResult.rows[0]
    const tenantId = tenant.id

    // b) Create primary domain
    await client.query(
      `INSERT INTO tenant_domains (tenant_id, domain, is_primary, ssl_enabled, created_at)
       VALUES ($1, $2, true, false, NOW())`,
      [tenantId, body.domain],
    )

    // c) Create default user group (Administrator)
    const groupResult = await client.query(
      `INSERT INTO user_groups (tenant_id, name, permissions)
       VALUES ($1, 'Administrator', '{"all": true}')
       RETURNING id`,
      [tenantId],
    )
    const groupId = groupResult.rows[0].id

    // d) Create admin user with argon2 hash
    const passwordHash = await hashPassword(body.adminPassword)
    await client.query(
      `INSERT INTO users (tenant_id, user_group_id, username, email, password_hash, first_name, last_name, is_super_admin, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, false, true, NOW(), NOW())`,
      [tenantId, groupId, body.adminEmail.split('@')[0], body.adminEmail, passwordHash, body.adminFirstName ?? 'Admin', body.adminLastName ?? ''],
    )

    // e) Default language: first active language from languages table
    const langResult = await client.query(
      `SELECT id FROM languages WHERE status = true ORDER BY sort_order ASC, id ASC LIMIT 1`,
    )
    if (langResult.rows[0]) {
      await client.query(
        `INSERT INTO tenant_languages (tenant_id, language_id, is_default) VALUES ($1, $2, true)`,
        [tenantId, langResult.rows[0].id],
      )
    }

    // f) Default currency: first active currency from currencies table
    const currResult = await client.query(
      `SELECT id FROM currencies WHERE status = true ORDER BY id ASC LIMIT 1`,
    )
    if (currResult.rows[0]) {
      await client.query(
        `INSERT INTO tenant_currencies (tenant_id, currency_id, is_default) VALUES ($1, $2, true)`,
        [tenantId, currResult.rows[0].id],
      )
    }

    // g) Default tenant settings
    const defaultSettings = [
      { key: 'store_name', value: body.name, group: 'general' },
      { key: 'store_email', value: body.email, group: 'general' },
      { key: 'store_phone', value: body.phone ?? '', group: 'general' },
      { key: 'meta_title', value: body.name, group: 'seo' },
      { key: 'meta_description', value: '', group: 'seo' },
      { key: 'items_per_page', value: '20', group: 'catalog' },
      { key: 'tax_enabled', value: 'true', group: 'tax' },
      { key: 'guest_checkout', value: 'true', group: 'checkout' },
      { key: 'maintenance_mode', value: 'false', group: 'general' },
      { key: 'order_status_default', value: 'pending', group: 'order' },
      { key: 'currency_auto_update', value: 'false', group: 'localisation' },
    ]

    for (const setting of defaultSettings) {
      await client.query(
        `INSERT INTO tenant_settings (tenant_id, key, value, "group") VALUES ($1, $2, $3, $4)`,
        [tenantId, setting.key, setting.value, setting.group],
      )
    }

    await client.query('COMMIT')

    return apiSuccess(
      {
        id: tenantId,
        name: tenant.name,
        slug: tenant.slug,
        email: tenant.email,
        plan: tenant.plan,
        status: tenant.status,
      },
      'Tenant created successfully',
    )
  } catch (err: any) {
    await client.query('ROLLBACK')
    console.error('[tenant:create] Transaction failed:', err)
    return apiError(`Failed to create tenant: ${err.message}`, 500)
  } finally {
    client.release()
  }
})
