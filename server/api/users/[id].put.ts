import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { users } from '../../database/schema'

const updateUserSchema = z.object({
  username: z.string().min(1).max(100).optional(),
  email: z.string().email().max(255).optional(),
  firstName: z.string().max(100).nullable().optional(),
  lastName: z.string().max(100).nullable().optional(),
  avatar: z.string().max(500).nullable().optional(),
  userGroupId: z.number().int().positive().optional(),
  status: z.boolean().optional(),
  password: z.string().min(6).max(100).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const id = Number(getRouterParam(event, 'id'))
  if (!id || isNaN(id)) return apiError('Invalid user ID', 400)

  const body = await validateBody(event, updateUserSchema)

  const db = useDB()

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.id, id), eq(users.tenantId, tenant.id)))
    .limit(1)

  if (!existing[0]) return apiError('User not found', 404)

  // Check email uniqueness if changing
  if (body.email) {
    const emailExists = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.tenantId, tenant.id), eq(users.email, body.email)))
      .limit(1)

    if (emailExists[0] && emailExists[0].id !== id) {
      return apiError('Email already in use', 409)
    }
  }

  const updateData: Record<string, any> = { updatedAt: new Date() }
  if (body.username !== undefined) updateData.username = body.username
  if (body.email !== undefined) updateData.email = body.email
  if (body.firstName !== undefined) updateData.firstName = body.firstName
  if (body.lastName !== undefined) updateData.lastName = body.lastName
  if (body.avatar !== undefined) updateData.avatar = body.avatar
  if (body.userGroupId !== undefined) updateData.userGroupId = body.userGroupId
  if (body.status !== undefined) updateData.status = body.status
  if (body.password) {
    updateData.passwordHash = await hashPassword(body.password)
  }

  const [updated] = await db
    .update(users)
    .set(updateData)
    .where(eq(users.id, id))
    .returning({
      id: users.id,
      username: users.username,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      status: users.status,
    })

  return apiSuccess(updated, 'User updated successfully')
})
