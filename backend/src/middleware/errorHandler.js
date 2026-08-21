import { HttpError } from '../utils/httpError.js'

export function notFound(request, _response, next) {
  next(new HttpError(404, `Route ${request.method} ${request.path} was not found.`, 'NOT_FOUND'))
}

export function errorHandler(error, _request, response, _next) {
  const isKnown = error instanceof HttpError
  const status = isKnown ? error.status : 500

  if (!isKnown) console.error(error)

  response.status(status).json({
    success: false,
    error: {
      code: isKnown ? error.code : 'INTERNAL_SERVER_ERROR',
      message: isKnown ? error.message : 'An unexpected server error occurred.'
    }
  })
}
