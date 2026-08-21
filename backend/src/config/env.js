import 'dotenv/config'

const requiredInProduction = ['JWT_SECRET', 'OMDB_API_KEY', 'DATABASE_URL']

if (process.env.NODE_ENV === 'production') {
  const missing = requiredInProduction.filter((name) => !process.env[name])
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }
}

export const env = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://movie_user:movie_password@localhost:5432/movie_review',
  jwtSecret: process.env.JWT_SECRET || 'development-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  omdbApiKey: process.env.OMDB_API_KEY || '',
  omdbBaseUrl: process.env.OMDB_BASE_URL || 'https://www.omdbapi.com',
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:8080',
  seedEmail: process.env.SEED_USER_EMAIL || 'reviewer@example.com',
  seedPassword: process.env.SEED_USER_PASSWORD || 'Movie123!'
}
