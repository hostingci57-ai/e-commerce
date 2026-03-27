import { eq } from 'drizzle-orm'
import { currencies } from '../../database/schema'

export default defineEventHandler(async (event) => {
  const db = useDB()

  const data = await db
    .select()
    .from(currencies)
    .where(eq(currencies.status, true))

  return apiSuccess(data)
})
