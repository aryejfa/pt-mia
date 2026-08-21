import { Router } from 'express'
import { detail, saveScore, search, topMovies } from '../controllers/movieController.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const movieRouter = Router()
movieRouter.use(requireAuth)
movieRouter.get('/top', asyncHandler(topMovies))
movieRouter.get('/search', asyncHandler(search))
movieRouter.get('/:imdbId', asyncHandler(detail))
movieRouter.put('/:imdbId/score', asyncHandler(saveScore))
