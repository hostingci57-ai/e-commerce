import { eq } from 'drizzle-orm'
import { customers, users } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const session = await getSession(event)
  if (!session) return apiError('Not authenticated', 401)

  const db = useDB()

  // Customer session
  if (session.customerId) {
    const result = await db
      .select({
        id: customers.id,
        email: customers.email,
        firstName: customers.firstName,
        lastName: customers.lastName,
        phone: customers.phone,
        newsletter: customers.newsletter,
        emailVerified: customers.emailVerified,
        createdAt: customers.createdAt,
      })
      .from(customers)
      .where(eq(customers.id, session.customerId))
      .limit(1)

    if (!result[0]) return apiError('Customer not found', 404)

    return apiSuccess({
      type: 'customer',
      ...result[0],
    })
  }

  // Admin/User session
  if (session.userId) {
    const result = await db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        avatar: users.avatar,
        isSuperAdmin: users.isSuperAdmin,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1)

    if (!result[0]) return apiError('User not found', 404)

    return apiSuccess({
      type: 'admin',
      ...result[0],
    })
  }

  return apiError('Not authenticated', 401)
})
