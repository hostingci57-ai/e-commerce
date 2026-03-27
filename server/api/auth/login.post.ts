import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
const uuidv4 = () => crypto.randomUUID()
import { customers, sessions } from '../../database/schema'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, loginSchema)

  const db = useDB()

  // Find customer by email + tenant
  const result = await db
    .select()
    .from(customers)
    .where(and(eq(customers.tenantId, tenant.id), eq(customers.email, body.email)))
    .limit(1)

  const customer = result[0]
  if (!customer) return apiError('Invalid email or password', 401)

  if (!customer.status) return apiError('Account is disabled', 403)

  // Verify password
  const valid = await verifyPassword(customer.passwordHash, body.password)
  if (!valid) return apiError('Invalid email or password', 401)

  // Create session
  const sessionId = uuidv4()
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days

  await db.insert(sessions).values({
    id: sessionId,
    customerId: customer.id,
    tenantId: tenant.id,
    data: {},
    expiresAt,
  })

  // Update last login
  await db
    .update(customers)
    .set({ lastLoginAt: new Date() })
    .where(eq(customers.id, customer.id))

  // Set cookie
  setCookie(event, 'session_id', sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60,
  })

  return apiSuccess({
    id: customer.id,
    email: customer.email,
    firstName: customer.firstName,
    lastName: customer.lastName,
  }, 'Login successful')
})
