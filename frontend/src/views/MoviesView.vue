<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { apiRequest } from '../api/client.js'
import AppHeader from '../components/AppHeader.vue'
import MovieCard from '../components/MovieCard.vue'
import PaginationControl from '../components/PaginationControl.vue'
import StatePanel from '../components/StatePanel.vue'

const route = useRoute()
const router = useRouter()
const input = ref(typeof route.query.q === 'string' ? route.query.q : '')
const searchInput = ref(null)
const searchedQuery = ref('')
const movies = ref([])
const pagination = ref({ page: 1, totalResults: 0, totalPages: 0 })
const status = ref('idle')
const error = ref('')

async function loadTopMovies() {
  status.value = 'loading-top'
  error.value = ''
  try {
    const result = await apiRequest('/api/movies/top')
    movies.value = result.data
    status.value = 'top'
  } catch (requestError) {
    error.value = requestError.message
    status.value = 'top-error'
  }
}

async function load(query, page = 1) {
  const cleanQuery = query.trim()
  if (cleanQuery.length < 2) {
    error.value = 'Enter at least 2 characters to search.'
    status.value = 'validation'
    return
  }

  searchedQuery.value = cleanQuery
  status.value = 'loading'
  error.value = ''
  try {
    const result = await apiRequest(`/api/movies/search?q=${encodeURIComponent(cleanQuery)}&page=${page}`)
    movies.value = result.data
    pagination.value = result.pagination
    status.value = result.data.length ? 'success' : 'empty'
  } catch (requestError) {
    error.value = requestError.message
    status.value = requestError.code === 'SEARCH_TOO_BROAD' ? 'refine' : 'error'
  }
}

function search() {
  const cleanQuery = input.value.trim()
  if (cleanQuery.length < 2) {
    load(cleanQuery)
    return
  }
  router.push({ name: 'movies', query: { q: cleanQuery, page: 1 } })
}

function changePage(page) {
  router.push({ name: 'movies', query: { q: searchedQuery.value, page } })
}

async function refineSearch() {
  input.value = searchedQuery.value
  await nextTick()
  searchInput.value?.focus()
}

watch(
  () => [route.query.q, route.query.page],
  ([query, page]) => {
    if (typeof query === 'string' && query) {
      input.value = query
      load(query, Math.max(1, Number(page) || 1))
    } else {
      loadTopMovies()
    }
  }
)

onMounted(() => {
  if (typeof route.query.q === 'string' && route.query.q) {
    load(route.query.q, Math.max(1, Number(route.query.page) || 1))
  } else {
    loadTopMovies()
  }
})
</script>

<template>
  <div class="app-shell">
    <AppHeader />
    <main class="content movies-page">
      <section class="search-hero">
        <span class="eyebrow">EXPLORE CINEMA</span>
        <h1>Find your next<br /><em>unforgettable</em> film.</h1>
        <form class="search-form" role="search" @submit.prevent="search">
          <span class="search-icon" aria-hidden="true">⌕</span>
          <input ref="searchInput" v-model="input" aria-label="Movie title" placeholder="Search by movie title…" />
          <button type="submit" :disabled="status === 'loading'">Search</button>
        </form>
        <p v-if="status === 'validation'" class="inline-error" role="alert">{{ error }}</p>
      </section>

      <StatePanel v-if="status === 'loading-top'" icon="" title="Loading top movies…" message="Preparing a collection of celebrated films.">
        <span class="spinner"></span>
      </StatePanel>
      <StatePanel v-else-if="status === 'loading'" icon="" title="Searching the archives…" message="Finding the best matches for your search.">
        <span class="spinner"></span>
      </StatePanel>
      <StatePanel v-else-if="status === 'empty'" icon="○" title="No films found" :message="`We couldn't find anything for “${searchedQuery}”. Try another title.`" />
      <StatePanel v-else-if="status === 'refine'" icon="⌕" title="Make your search more specific" :message="error">
        <button class="secondary-button" type="button" @click="refineSearch">Refine search</button>
      </StatePanel>
      <StatePanel v-else-if="status === 'error'" icon="!" title="Unable to load movies" :message="error">
        <button class="secondary-button" type="button" @click="load(searchedQuery, pagination.page || 1)">Try again</button>
      </StatePanel>
      <StatePanel v-else-if="status === 'top-error'" icon="!" title="Unable to load top movies" :message="error">
        <button class="secondary-button" type="button" @click="loadTopMovies">Try again</button>
      </StatePanel>

      <section v-else-if="status === 'success' || status === 'top'" class="results-section">
        <div class="results-heading">
          <div v-if="status === 'top'"><span class="eyebrow">CURATED FOR YOU</span><h2>Top movies to discover</h2></div>
          <div v-else><span class="eyebrow">SEARCH RESULTS</span><h2>Films matching “{{ searchedQuery }}”</h2></div>
          <p v-if="status === 'top'">{{ movies.length }} essential titles</p>
          <p v-else>{{ pagination.totalResults.toLocaleString() }} titles found</p>
        </div>
        <div class="movie-grid">
          <MovieCard v-for="movie in movies" :key="movie.imdbID" :movie="movie" />
        </div>
        <PaginationControl v-if="status === 'success' && pagination.totalPages > 1" :page="pagination.page" :total-pages="pagination.totalPages" @change="changePage" />
      </section>
    </main>
    <footer class="app-footer"><span>REELMARK</span><span>Movie data provided by OMDb</span></footer>
  </div>
</template>
