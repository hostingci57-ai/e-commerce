import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
const uuidv4 = () => crypto.randomUUID()
import { customers, sessions } from '../../database/schema'

const registerSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().max(255),
  password: z.string().min(6).max(100),
  phone: z.string().max(50).optional(),
  newsletter: z.boolean().optional().default(false),
})

export default defineEventHandler(async (event) => {
  const tenant = await getTenantFromEvent(event)
  if (!tenant) return apiError('Tenant not found', 404)

  const body = await validateBody(event, registerSchema)

  const db = useDB()

  // Check if email already exists for this tenant
  const existing = await db
    .select({ id: customers.id })
    .from(customers)
    .where(and(eq(customers.tenantId, tenant.id), eq(customers.email, body.email)))
    .limit(1)

  if (existing.length > 0) {
    return apiError('Email already registered', 409)
  }

  // Hash password
  const passwordHash = await hashPassword(body.password)

  // Create customer
  const [customer] = await db
    .insert(customers)
    .values({
      tenantId: tenant.id,
      email: body.email,
      passwordHash,
      firstName: body.firstName,
      lastName: body.lastName,
      phone: body.phone ?? null,
      newsletter: body.newsletter,
      status: true,
      ip: getRequestIP(event) ?? null,
    })
    .returning()

  // Create session
  const sessionId = uuidv4()
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

  await db.insert(sessions).values({
    id: sessionId,
    customerId: customer.id,
    tenantId: tenant.id,
    data: {},
    expiresAt,
  })

  // Set cookie
  setCookie(event, 'session_id', sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60,
  })

  return apiSuccess({
    customer: {
      id: customer.id,
      email: customer.email,
      firstName: customer.firstName,
      lastName: customer.lastName,
    },
    sessionId,
  }, 'Registration successful')
})
