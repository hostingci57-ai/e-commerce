import { eq, and } from 'drizzle-orm'
import { products } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid product ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, id), eq(products.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Product not found', 404)

  // Cascade deletes handle descriptions, images, options, etc.
  await db.delete(products).where(eq(products.id, id))

  return apiSuccess(null, 'Product deleted successfully')
})
