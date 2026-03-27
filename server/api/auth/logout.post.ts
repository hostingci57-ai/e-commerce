import { eq } from 'drizzle-orm'
import { sessions } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const sessionId = getCookie(event, 'session_id')

  if (sessionId) {
    const db = useDB()
    await db.delete(sessions).where(eq(sessions.id, sessionId))
  }

  // Clear cookie
  deleteCookie(event, 'session_id', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  return apiSuccess(null, 'Logged out successfully')
})
