import { eq } from 'drizzle-orm'
import { customers } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)

  if (!session.customerId) return apiError('Customer access required', 403)

  const db = useDB()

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

  return apiSuccess(result[0])
})
