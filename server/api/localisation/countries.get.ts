import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { countries } from '../../database/schema'

const querySchema = z.object({
  status: z.enum(['true', 'false']).optional(),
})

export default defineEventHandler(async (event) => {
  const query = validateQuery(event, querySchema)
  const db = useDB()

  const where = query.status !== undefined
    ? eq(countries.status, query.status === 'true')
    : eq(countries.status, true)

  const data = await db
    .select()
    .from(countries)
    .where(where)
    .orderBy(countries.name)

  return apiSuccess(data)
})
