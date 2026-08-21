import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { authRouter } from './routes/authRoutes.js'
import { movieRouter } from './routes/movieRoutes.js'

export const app = express()

app.disable('x-powered-by')
app.use((_request, response, next) => {
  response.set('X-Test-Header', 'ayylmao')
  next()
})
app.use(helmet())
app.use(cors({ origin: env.frontendOrigin, exposedHeaders: ['X-Test-Header'] }))
app.use(express.json({ limit: '20kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ success: true, data: { status: 'ok' } })
})
app.use('/api/auth', authRouter)
app.use('/api/movies', movieRouter)
app.use(notFound)
app.use(errorHandler)
