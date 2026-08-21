import { env } from '../config/env.js'
import { HttpError } from '../utils/httpError.js'

const topMovieIds = [
  'tt0111161',
  'tt0068646',
  'tt0468569',
  'tt0071562',
  'tt0050083',
  'tt0108052',
  'tt0167260',
  'tt0110912',
  'tt0120737',
  'tt0060196'
]

let topMoviesCache = { data: null, expiresAt: 0 }

async function requestOmdb(parameters) {
  if (!env.omdbApiKey) {
    throw new HttpError(503, 'OMDb API is not configured.', 'OMDB_NOT_CONFIGURED')
  }

  const url = new URL(env.omdbBaseUrl)
  url.search = new URLSearchParams({ apikey: env.omdbApiKey, ...parameters })
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  try {
    const response = await fetch(url, { signal: controller.signal })
    let payload = null

    try {
      payload = await response.json()
    } catch {
      // A non-JSON provider response is handled using its HTTP status below.
    }

    const providerError = String(payload?.Error || '')
    if (response.status === 401 || /invalid api key|no api key provided/i.test(providerError)) {
      throw new HttpError(
        503,
        'The configured OMDb API key is invalid or has not been activated.',
        'OMDB_INVALID_API_KEY'
      )
    }
    if (response.status === 429 || /request limit reached/i.test(providerError)) {
      throw new HttpError(
        503,
        'The OMDb API request limit has been reached. Please try again later.',
        'OMDB_RATE_LIMITED'
      )
    }
    if (!response.ok) {
      throw new HttpError(502, 'The movie provider is currently unavailable.', 'OMDB_UNAVAILABLE')
    }
    if (!payload) {
      throw new HttpError(502, 'The movie provider returned an invalid response.', 'OMDB_INVALID_RESPONSE')
    }
    return payload
  } catch (error) {
    if (error instanceof HttpError) throw error
    if (error.name === 'AbortError') {
      throw new HttpError(504, 'The movie provider took too long to respond.', 'OMDB_TIMEOUT')
    }
    throw new HttpError(502, 'Unable to contact the movie provider.', 'OMDB_UNAVAILABLE')
  } finally {
    clearTimeout(timeout)
  }
}

export async function searchMovies(query, page) {
  const payload = await requestOmdb({ s: query, page: String(page) })

  if (payload.Response === 'False') {
    if (/movie not found/i.test(payload.Error || '')) {
      return { data: [], pagination: { page, totalResults: 0, totalPages: 0 } }
    }
    if (/too many results/i.test(payload.Error || '')) {
      throw new HttpError(
        422,
        'Too many movies match this search. Enter a more specific title.',
        'SEARCH_TOO_BROAD'
      )
    }
    throw new HttpError(502, payload.Error || 'Movie search failed.', 'OMDB_ERROR')
  }

  const totalResults = Number(payload.totalResults || 0)
  return {
    data: payload.Search || [],
    pagination: { page, totalResults, totalPages: Math.ceil(totalResults / 10) }
  }
}

export async function getMovie(imdbId) {
  const payload = await requestOmdb({ i: imdbId, plot: 'full' })
  if (payload.Response === 'False') {
    if (/not found/i.test(payload.Error || '')) {
      throw new HttpError(404, 'Movie not found.', 'MOVIE_NOT_FOUND')
    }
    throw new HttpError(502, payload.Error || 'Movie detail failed to load.', 'OMDB_ERROR')
  }
  return payload
}

export async function getTopMovies() {
  if (topMoviesCache.data && topMoviesCache.expiresAt > Date.now()) {
    return topMoviesCache.data
  }

  const results = await Promise.allSettled(topMovieIds.map((imdbId) => getMovie(imdbId)))
  const movies = results
    .filter((result) => result.status === 'fulfilled')
    .map((result) => result.value)

  if (!movies.length) {
    const firstFailure = results.find((result) => result.status === 'rejected')
    throw firstFailure?.reason || new HttpError(502, 'Top movies failed to load.', 'OMDB_ERROR')
  }

  topMoviesCache = { data: movies, expiresAt: Date.now() + 60 * 60 * 1000 }
  return movies
}
