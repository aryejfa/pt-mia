import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { HttpError } from '../utils/httpError.js'

export function requireAuth(request, _response, next) {
  const authorization = request.get('authorization') || ''
  const [scheme, token] = authorization.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Authentication is required.', 'UNAUTHORIZED'))
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret)
    request.user = { id: Number(payload.sub), email: payload.email }
    return next()
  } catch {
    return next(new HttpError(401, 'Your session is invalid or has expired.', 'UNAUTHORIZED'))
  }
}
