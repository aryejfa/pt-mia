import { findScore, upsertScore } from '../repositories/scoreRepository.js'
import { getMovie, getTopMovies, searchMovies } from '../services/omdbService.js'
import { HttpError } from '../utils/httpError.js'

const imdbPattern = /^tt\d{5,12}$/i

function validateImdbId(value) {
  if (!imdbPattern.test(value)) {
    throw new HttpError(400, 'Invalid IMDb identifier.', 'VALIDATION_ERROR')
  }
}

export async function search(request, response) {
  const query = String(request.query.q || '').trim()
  const page = Number(request.query.page || 1)

  if (query.length < 2 || query.length > 100) {
    throw new HttpError(400, 'Search term must be between 2 and 100 characters.', 'VALIDATION_ERROR')
  }
  if (!Number.isInteger(page) || page < 1 || page > 100) {
    throw new HttpError(400, 'Page must be an integer between 1 and 100.', 'VALIDATION_ERROR')
  }

  const result = await searchMovies(query, page)
  response.json({ success: true, ...result })
}

export async function topMovies(_request, response) {
  const movies = await getTopMovies()
  response.json({ success: true, data: movies })
}

export async function detail(request, response) {
  const { imdbId } = request.params
  validateImdbId(imdbId)

  const [movie, scoreRecord] = await Promise.all([
    getMovie(imdbId),
    findScore(request.user.id, imdbId)
  ])

  response.json({ success: true, data: { movie, myScore: scoreRecord?.score ?? null } })
}

export async function saveScore(request, response) {
  const { imdbId } = request.params
  validateImdbId(imdbId)
  const score = Number(request.body?.score)

  if (!Number.isInteger(score) || score < 1 || score > 10) {
    throw new HttpError(400, 'Score must be a whole number between 1 and 10.', 'VALIDATION_ERROR')
  }

  const saved = await upsertScore(request.user.id, imdbId, score)
  response.json({ success: true, data: { imdbId, ...saved } })
}
