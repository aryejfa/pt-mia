import { useAuth } from '../stores/auth.js'

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function apiRequest(path, options = {}) {
  const auth = useAuth()
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (auth.state.token) headers.Authorization = `Bearer ${auth.state.token}`

  let response
  try {
    response = await fetch(path, { ...options, headers })
  } catch {
    throw new ApiError('The server could not be reached. Check your connection and try again.', 0, 'NETWORK_ERROR')
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (response.status === 401 && path !== '/api/auth/login') {
    auth.clearSession()
    const next = encodeURIComponent(window.location.pathname + window.location.search)
    window.location.assign(`/login?redirect=${next}`)
    throw new ApiError('Your session has ended. Please sign in again.', 401, 'UNAUTHORIZED')
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message || 'Something went wrong. Please try again.',
      response.status,
      payload?.error?.code
    )
  }

  return payload
}
