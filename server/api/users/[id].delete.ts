import { eq, and } from 'drizzle-orm'
import { users } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const { user: currentUser } = await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid user ID', 400)

  // Prevent self-deletion
  if (currentUser.id === id) {
    return apiError('Cannot delete your own account', 400)
  }

  const db = useDB()

  const existing = await db
    .select({ id: users.id, isSuperAdmin: users.isSuperAdmin })
    .from(users)
    .where(and(eq(users.id, id), eq(users.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('User not found', 404)

  // Prevent deleting super admin
  if (existing[0].isSuperAdmin) {
    return apiError('Cannot delete super admin', 400)
  }

  await db.delete(users).where(eq(users.id, id))

  return apiSuccess(null, 'User deleted successfully')
})
