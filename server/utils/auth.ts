import type { H3Event } from 'h3'
import { eq, and } from 'drizzle-orm'
import { sessions, users, customers } from '../database/schema'

interface SessionData {
  id: string
  userId: number | null
  customerId: number | null
  tenantId: number | null
  data: Record<string, any>
}

/**
 * Get session from cookie
 * Looks up session in DB, validates expiry
 */
export async function getSession(event: H3Event): Promise<SessionData | null> {
  const sessionId = getCookie(event, 'session_id')
  if (!sessionId) return null

  const db = useDB()
  const result = await db
    .select()
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .limit(1)

  const session = result[0]
  if (!session) return null

  // Check expiry
  if (new Date(session.expiresAt) < new Date()) {
    // Expired — clean up
    await db.delete(sessions).where(eq(sessions.id, sessionId))
    return null
  }

  return {
    id: session.id,
    userId: session.userId,
    customerId: session.customerId,
    tenantId: session.tenantId,
    data: (session.data as Record<string, any>) ?? {},
  }
}

/**
 * Require authenticated session (user or customer)
 * Throws 401 if not authenticated
 */
export async function requireAuth(event: H3Event): Promise<SessionData> {
  const session = await getSession(event)

  if (!session || (!session.userId && !session.customerId)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Authentication required',
    })
  }

  return session
}

/**
 * Require admin user (panel access)
 * Throws 401/403 if not authenticated or not admin
 */
export async function requireAdmin(event: H3Event) {
  const session = await requireAuth(event)

  if (!session.userId) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Admin access required',
    })
  }

  // Verify session tenant matches request tenant (prevent cross-tenant access)
  const tenant = await getTenantFromEvent(event)
  if (tenant && session.tenantId && session.tenantId !== tenant.id) {
    // Allow super admins to access any tenant
    const db = useDB()
    const adminUser = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1)

    if (!adminUser[0]?.isSuperAdmin) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Access denied: tenant mismatch',
      })
    }

    if (!adminUser[0].status) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Account disabled',
      })
    }

    return { session, user: adminUser[0] }
  }

  const db = useDB()
  const user = await db
    .select()
    .from(users)
    .where(eq(users.id, session.userId))
    .limit(1)

  if (!user[0] || !user[0].status) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Account disabled',
    })
  }

  return { session, user: user[0] }
}

/**
 * Require super admin
 * Throws 401/403 if not super admin
 */
export async function requireSuperAdmin(event: H3Event) {
  const { session, user } = await requireAdmin(event)

  if (!user.isSuperAdmin) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Super admin access required',
    })
  }

  return { session, user }
}
