import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { users } from '../../database/schema'

const createUserSchema = z.object({
  username: z.string().min(1).max(100),
  email: z.string().email().max(255),
  password: z.string().min(6).max(100),
  firstName: z.string().max(100).optional(),
  lastName: z.string().max(100).optional(),
  userGroupId: z.number().int().positive(),
  status: z.boolean().default(true),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, createUserSchema)

  const db = useDB()

  // Check email uniqueness
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.tenantId, tenant.id), eq(users.email, body.email)))
    .limit(1)

  if (existing[0]) return apiError('Email already in use', 409)

  const passwordHash = await hashPassword(body.password)

  const [user] = await db
    .insert(users)
    .values({
      tenantId: tenant.id,
      username: body.username,
      email: body.email,
      passwordHash,
      firstName: body.firstName ?? null,
      lastName: body.lastName ?? null,
      userGroupId: body.userGroupId,
      status: body.status,
      isSuperAdmin: false,
    })
    .returning({
      id: users.id,
      username: users.username,
      email: users.email,
      firstName: users.firstName,
      lastName: users.lastName,
      status: users.status,
    })

  return apiSuccess(user, 'User created successfully')
})
