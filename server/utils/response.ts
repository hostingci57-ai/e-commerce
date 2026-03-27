import type { ApiResponse, ApiError } from '~~/shared/types/api'

/**
 * Standard success response
 */
export function apiSuccess<T>(data: T, message?: string): ApiResponse<T> {
  return {
    success: true,
    data,
    ...(message && { message }),
  }
}

/**
 * Standard error response — throws H3 error
 */
export function apiError(message: string, statusCode: number = 400): never {
  throw createError({
    statusCode,
    statusMessage: message,
    data: {
      success: false,
      message,
      statusCode,
    } satisfies ApiError,
  })
}
