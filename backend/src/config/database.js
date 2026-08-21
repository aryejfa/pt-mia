import pg from 'pg'
import bcrypt from 'bcryptjs'
import { env } from './env.js'

const { Pool } = pg

export const pool = new Pool({ connectionString: env.databaseUrl })

const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds))

export async function initializeDatabase({ attempts = 15 } = {}) {
  let lastError

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await pool.query('SELECT 1')
      break
    } catch (error) {
      lastError = error
      if (attempt === attempts) throw lastError
      console.log(`Database is not ready (attempt ${attempt}/${attempts}); retrying...`)
      await pause(2000)
    }
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS movie_scores (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      imdb_id VARCHAR(32) NOT NULL,
      score SMALLINT NOT NULL CHECK (score BETWEEN 1 AND 10),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_id, imdb_id)
    );

    CREATE INDEX IF NOT EXISTS movie_scores_user_id_idx ON movie_scores(user_id);
  `)

  const passwordHash = await bcrypt.hash(env.seedPassword, 12)
  await pool.query(
    `INSERT INTO users (email, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (email) DO NOTHING`,
    [env.seedEmail.toLowerCase(), passwordHash]
  )
}
