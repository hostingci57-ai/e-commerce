import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
const uuidv4 = () => crypto.randomUUID()
import { users, sessions } from '../../database/schema'

const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, adminLoginSchema)

  const db = useDB()

  // Find user by email + tenant (or super admin without tenant)
  const result = await db
    .select()
    .from(users)
    .where(and(eq(users.tenantId, tenant.id), eq(users.email, body.email)))
    .limit(1)

  const user = result[0]
  if (!user) return apiError('Invalid email or password', 401)

  if (!user.status) return apiError('Account is disabled', 403)

  // Verify password
  const valid = await verifyPassword(user.passwordHash, body.password)
  if (!valid) return apiError('Invalid email or password', 401)

  // Create session
  const sessionId = uuidv4()
  const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000) // 8 hours for admin

  await db.insert(sessions).values({
    id: sessionId,
    userId: user.id,
    tenantId: tenant.id,
    data: { role: user.isSuperAdmin ? 'super_admin' : 'admin' },
    expiresAt,
  })

  // Update last login
  await db
    .update(users)
    .set({ lastLoginAt: new Date() })
    .where(eq(users.id, user.id))

  // Set cookie
  setCookie(event, 'session_id', sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 8 * 60 * 60,
  })

  return apiSuccess({
    id: user.id,
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    isSuperAdmin: user.isSuperAdmin,
  }, 'Admin login successful')
})
