import { eq, desc } from 'drizzle-orm'
import { themes } from '../../database/schema'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const db = useDB()

  const data = await db
    .select()
    .from(themes)
    .orderBy(desc(themes.createdAt))

  return apiSuccess(data)
})
