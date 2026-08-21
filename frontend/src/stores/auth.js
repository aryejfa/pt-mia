import { computed, reactive } from 'vue'

const TOKEN_KEY = 'reelmark_token'
const USER_KEY = 'reelmark_user'

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

const state = reactive({ token: localStorage.getItem(TOKEN_KEY), user: readUser() })

function isJwtActive(token) {
  if (!token) return false
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export function useAuth() {
  const isAuthenticated = computed(() => isJwtActive(state.token))

  function setSession(data) {
    state.token = data.token
    state.user = data.user
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
  }

  function clearSession() {
    state.token = null
    state.user = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  return { state, isAuthenticated, setSession, clearSession }
}
