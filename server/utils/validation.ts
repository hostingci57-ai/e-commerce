import type { H3Event } from 'h3'
import { z, type ZodSchema } from 'zod'

/**
 * Validate request body against a Zod schema
 * Throws H3 error with validation details on failure
 */
export async function validateBody<T extends ZodSchema>(
  event: H3Event,
  schema: T,
): Promise<z.infer<T>> {
  const body = await readBody(event)

  const result = schema.safeParse(body)

  if (!result.success) {
    const errors: Record<string, string[]> = {}
    for (const issue of result.error.issues) {
      const path = issue.path.join('.') || '_root'
      if (!errors[path]) errors[path] = []
      errors[path].push(issue.message)
    }

    throw createError({
      statusCode: 422,
      statusMessage: 'Validation failed',
      data: {
        success: false,
        message: 'Validation failed',
        statusCode: 422,
        errors,
      },
    })
  }

  return result.data
}

/**
 * Validate query parameters against a Zod schema
 */
export function validateQuery<T extends ZodSchema>(
  event: H3Event,
  schema: T,
): z.infer<T> {
  const query = getQuery(event)

  const result = schema.safeParse(query)

  if (!result.success) {
    const errors: Record<string, string[]> = {}
    for (const issue of result.error.issues) {
      const path = issue.path.join('.') || '_root'
      if (!errors[path]) errors[path] = []
      errors[path].push(issue.message)
    }

    throw createError({
      statusCode: 422,
      statusMessage: 'Invalid query parameters',
      data: {
        success: false,
        message: 'Invalid query parameters',
        statusCode: 422,
        errors,
      },
    })
  }

  return result.data
}
