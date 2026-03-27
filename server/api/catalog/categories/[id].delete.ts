import { eq, and } from 'drizzle-orm'
import { categories } from '../../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid category ID', 400)

  const db = useDB()

  const existing = await db
    .select({ id: categories.id })
    .from(categories)
    .where(and(eq(categories.id, id), eq(categories.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('Category not found', 404)

  // Check for child categories
  const children = await db
    .select({ id: categories.id })
    .from(categories)
    .where(and(eq(categories.parentId, id), eq(categories.tenantId, tenant.id)))
    .limit(1)

  if (children.length > 0) {
    return apiError('Cannot delete category with child categories', 400)
  }

  await db.delete(categories).where(eq(categories.id, id))

  return apiSuccess(null, 'Category deleted successfully')
})
