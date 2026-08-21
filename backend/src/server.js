import { app } from './app.js'
import { env } from './config/env.js'
import { initializeDatabase, pool } from './config/database.js'

async function start() {
  await initializeDatabase()
  const server = app.listen(env.port, () => {
    console.log(`Backend listening on port ${env.port}`)
  })

  const shutdown = async () => {
    server.close(async () => {
      await pool.end()
      process.exit(0)
    })
  }

  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}

start().catch((error) => {
  console.error('Backend failed to start:', error)
  process.exit(1)
})
