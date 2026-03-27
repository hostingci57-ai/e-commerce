import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { tenants } from '../../database/schema'

const deleteSchema = z.object({
  confirm: z.literal(true, {
    errorMap: () => ({ message: 'You must confirm deletion by sending confirm: true' }),
  }),
})

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid tenant ID', 400)

  const body = await validateBody(event, deleteSchema)

  const db = useDB()

  // Check existence
  const existing = await db
    .select({ id: tenants.id, name: tenants.name })
    .from(tenants)
    .where(eq(tenants.id, id))
    .limit(1)

  if (!existing[0]) return apiError('Tenant not found', 404)

  // Cascade delete using raw SQL transaction
  // Order matters: delete from child tables first, then parent
  const pool = usePool()
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // Delete all tenant-related data in dependency order
    // Order/cart related
    await client.query(`DELETE FROM order_products WHERE order_id IN (SELECT id FROM orders WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM order_totals WHERE order_id IN (SELECT id FROM orders WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM order_histories WHERE order_id IN (SELECT id FROM orders WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM orders WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM cart_items WHERE cart_id IN (SELECT id FROM carts WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM carts WHERE tenant_id = $1`, [id])

    // Product related
    await client.query(`DELETE FROM product_descriptions WHERE product_id IN (SELECT id FROM products WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM product_images WHERE product_id IN (SELECT id FROM products WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM product_to_categories WHERE product_id IN (SELECT id FROM products WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM product_specials WHERE product_id IN (SELECT id FROM products WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM product_discounts WHERE product_id IN (SELECT id FROM products WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM product_options WHERE product_id IN (SELECT id FROM products WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM product_option_values WHERE product_id IN (SELECT id FROM products WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM product_attributes WHERE product_id IN (SELECT id FROM products WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM product_filters WHERE product_id IN (SELECT id FROM products WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM products WHERE tenant_id = $1`, [id])

    // Category related
    await client.query(`DELETE FROM category_descriptions WHERE category_id IN (SELECT id FROM categories WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM categories WHERE tenant_id = $1`, [id])

    // Customer related
    await client.query(`DELETE FROM customer_addresses WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM customers WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM customer_groups WHERE tenant_id = $1`, [id])

    // Reviews
    await client.query(`DELETE FROM reviews WHERE tenant_id = $1`, [id])

    // Coupons
    await client.query(`DELETE FROM coupons WHERE tenant_id = $1`, [id])

    // CMS
    await client.query(`DELETE FROM page_descriptions WHERE page_id IN (SELECT id FROM pages WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM pages WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM article_descriptions WHERE article_id IN (SELECT id FROM articles WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM articles WHERE tenant_id = $1`, [id])

    // Design
    await client.query(`DELETE FROM banner_images WHERE banner_id IN (SELECT id FROM banners WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM banners WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM seo_urls WHERE tenant_id = $1`, [id])

    // Manufacturers
    await client.query(`DELETE FROM manufacturers WHERE tenant_id = $1`, [id])

    // Notifications
    await client.query(`DELETE FROM notifications WHERE tenant_id = $1`, [id])

    // Settings / Sessions
    await client.query(`DELETE FROM settings WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM sessions WHERE tenant_id = $1`, [id])

    // Users
    await client.query(`DELETE FROM users WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM user_groups WHERE tenant_id = $1`, [id])

    // Tax
    await client.query(`DELETE FROM tax_rules WHERE tax_class_id IN (SELECT id FROM tax_classes WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM tax_rates WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM tax_classes WHERE tenant_id = $1`, [id])

    // Geo zones
    await client.query(`DELETE FROM zone_to_geo_zones WHERE geo_zone_id IN (SELECT id FROM geo_zones WHERE tenant_id = $1)`, [id])
    await client.query(`DELETE FROM geo_zones WHERE tenant_id = $1`, [id])

    // Order statuses
    await client.query(`DELETE FROM order_statuses WHERE tenant_id = $1`, [id])

    // Tenant theme
    await client.query(`DELETE FROM tenant_themes WHERE tenant_id = $1`, [id])

    // Tenant bridge tables
    await client.query(`DELETE FROM tenant_languages WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM tenant_currencies WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM tenant_settings WHERE tenant_id = $1`, [id])
    await client.query(`DELETE FROM tenant_domains WHERE tenant_id = $1`, [id])

    // Finally delete tenant
    await client.query(`DELETE FROM tenants WHERE id = $1`, [id])

    await client.query('COMMIT')

    // Invalidate Redis cache if available
    const redis = useRedis()
    if (redis) {
      try {
        const keys = await redis.keys(`tenant:*`)
        if (keys.length > 0) {
          await redis.del(...keys)
        }
      } catch {
        // Redis unavailable
      }
    }

    return apiSuccess({ id }, `Tenant "${existing[0].name}" deleted successfully`)
  } catch (err: any) {
    await client.query('ROLLBACK')
    console.error('[tenant:delete] Transaction failed:', err)
    return apiError(`Failed to delete tenant: ${err.message}`, 500)
  } finally {
    client.release()
  }
})
