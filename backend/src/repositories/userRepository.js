import { pool } from '../config/database.js'

export async function findUserByEmail(email) {
  const result = await pool.query(
    'SELECT id, email, password_hash FROM users WHERE email = $1 LIMIT 1',
    [email.toLowerCase()]
  )
  return result.rows[0] || null
}
