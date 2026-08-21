import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../stores/auth.js'
import LoginView from '../views/LoginView.vue'
import MovieDetailView from '../views/MovieDetailView.vue'
import MoviesView from '../views/MoviesView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/movies' },
    { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
    { path: '/movies', name: 'movies', component: MoviesView, meta: { requiresAuth: true } },
    {
      path: '/movies/:imdbId',
      name: 'movie-detail',
      component: MovieDetailView,
      meta: { requiresAuth: true }
    },
    { path: '/:pathMatch(.*)*', redirect: '/movies' }
  ],
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to) => {
  const auth = useAuth()
  if (!auth.isAuthenticated.value && auth.state.token) auth.clearSession()

  if (to.meta.requiresAuth && !auth.isAuthenticated.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && auth.isAuthenticated.value) return { name: 'movies' }
})

export default router
