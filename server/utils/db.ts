import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from '../database/schema'

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null
let _pool: pg.Pool | null = null

/**
 * Drizzle + pg Pool singleton
 * Uses useRuntimeConfig for connection string
 */
export function useDB() {
  if (_db) return _db

  const config = useRuntimeConfig()

  _pool = new pg.Pool({
    connectionString: config.databaseUrl,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  })

  _db = drizzle(_pool, { schema })

  return _db
}

/**
 * Get raw pg Pool (for advanced queries or transactions)
 */
export function usePool() {
  if (!_pool) {
    useDB() // Initialize pool
  }
  return _pool!
}
