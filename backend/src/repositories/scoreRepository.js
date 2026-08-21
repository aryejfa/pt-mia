import { pool } from '../config/database.js'

export async function findScore(userId, imdbId) {
  const result = await pool.query(
    `SELECT score, created_at AS "createdAt", updated_at AS "updatedAt"
     FROM movie_scores WHERE user_id = $1 AND imdb_id = $2`,
    [userId, imdbId]
  )
  return result.rows[0] || null
}

export async function upsertScore(userId, imdbId, score) {
  const result = await pool.query(
    `INSERT INTO movie_scores (user_id, imdb_id, score)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, imdb_id)
     DO UPDATE SET score = EXCLUDED.score, updated_at = NOW()
     RETURNING score, created_at AS "createdAt", updated_at AS "updatedAt"`,
    [userId, imdbId, score]
  )
  return result.rows[0]
}
