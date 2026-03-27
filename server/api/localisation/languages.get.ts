import { eq } from 'drizzle-orm'
import { languages } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const db = useDB()

  const data = await db
    .select()
    .from(languages)
    .where(eq(languages.status, true))
    .orderBy(languages.sortOrder)

  return apiSuccess(data)
})
