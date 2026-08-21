<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { apiRequest } from '../api/client.js'
import AppHeader from '../components/AppHeader.vue'
import StatePanel from '../components/StatePanel.vue'

const route = useRoute()
const router = useRouter()
const movie = ref(null)
const myScore = ref(null)
const selectedScore = ref(null)
const status = ref('loading')
const error = ref('')
const saving = ref(false)
const saveMessage = ref('')
const scoreError = ref('')

const ratings = computed(() => movie.value?.Ratings || [])
const details = computed(() => {
  if (!movie.value) return []
  return [
    ['Released', movie.value.Released], ['Runtime', movie.value.Runtime],
    ['Language', movie.value.Language], ['Country', movie.value.Country],
    ['Director', movie.value.Director], ['Writer', movie.value.Writer],
    ['Actors', movie.value.Actors], ['Awards', movie.value.Awards],
    ['IMDb Votes', movie.value.imdbVotes], ['Metascore', movie.value.Metascore],
    ['Box Office', movie.value.BoxOffice], ['Production', movie.value.Production],
    ['DVD Release', movie.value.DVD], ['Website', movie.value.Website],
    ['IMDb ID', movie.value.imdbID]
  ].filter(([, value]) => value && value !== 'N/A')
})

async function loadDetail() {
  status.value = 'loading'
  error.value = ''
  try {
    const result = await apiRequest(`/api/movies/${encodeURIComponent(route.params.imdbId)}`)
    movie.value = result.data.movie
    myScore.value = result.data.myScore
    selectedScore.value = result.data.myScore
    status.value = 'success'
  } catch (requestError) {
    error.value = requestError.message
    status.value = 'error'
  }
}

async function saveScore() {
  scoreError.value = ''
  saveMessage.value = ''
  if (!selectedScore.value) {
    scoreError.value = 'Choose a score from 1 to 10.'
    return
  }
  saving.value = true
  try {
    const result = await apiRequest(`/api/movies/${encodeURIComponent(route.params.imdbId)}/score`, {
      method: 'PUT', body: JSON.stringify({ score: selectedScore.value })
    })
    myScore.value = result.data.score
    saveMessage.value = 'Your score has been saved.'
  } catch (requestError) {
    scoreError.value = requestError.message
  } finally {
    saving.value = false
  }
}

watch(selectedScore, () => { saveMessage.value = ''; scoreError.value = '' })
onMounted(loadDetail)
</script>

<template>
  <div class="app-shell detail-shell">
    <AppHeader />
    <main class="content detail-page">
      <button class="back-button" type="button" @click="router.back()">← Back to results</button>

      <StatePanel v-if="status === 'loading'" icon="" title="Loading movie details…" message="Opening the film archive."><span class="spinner"></span></StatePanel>
      <StatePanel v-else-if="status === 'error'" icon="!" title="This movie could not be loaded" :message="error">
        <button class="secondary-button" type="button" @click="loadDetail">Try again</button>
        <RouterLink class="text-link" to="/movies">Return to search</RouterLink>
      </StatePanel>

      <template v-else-if="movie">
        <section class="detail-hero">
          <div class="detail-poster">
            <img v-if="movie.Poster && movie.Poster !== 'N/A'" :src="movie.Poster" :alt="`${movie.Title} poster`" @error="$event.target.style.display = 'none'" />
            <div class="poster-placeholder"><span>R</span></div>
          </div>
          <div class="detail-intro">
            <div class="detail-kicker"><span>{{ movie.Type }}</span><span>{{ movie.Rated !== 'N/A' ? movie.Rated : 'Not rated' }}</span><span>{{ movie.Year }}</span></div>
            <h1>{{ movie.Title }}</h1>
            <p class="genre">{{ movie.Genre }}</p>
            <p class="plot">{{ movie.Plot }}</p>
            <div class="ratings-row">
              <div v-if="movie.imdbRating && movie.imdbRating !== 'N/A'" class="rating-feature"><span class="star">★</span><div><strong>{{ movie.imdbRating }}</strong><small>/ 10 IMDb</small></div></div>
              <div v-for="rating in ratings.slice(0, 2)" :key="rating.Source" class="rating-small"><strong>{{ rating.Value }}</strong><span>{{ rating.Source }}</span></div>
            </div>
          </div>
        </section>

        <div class="detail-columns">
          <section class="movie-information">
            <span class="eyebrow">FILM INFORMATION</span>
            <dl>
              <div v-for="([label, value]) in details" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div>
            </dl>
          </section>
          <aside class="score-card">
            <span class="eyebrow">YOUR SCORE</span>
            <div v-if="myScore" class="current-score"><strong>{{ myScore }}</strong><span>/ 10</span></div>
            <h2>{{ myScore ? 'Change your rating' : 'What did you think?' }}</h2>
            <p>{{ myScore ? 'Choose a new score and save your update.' : 'Give this film a score from 1 to 10.' }}</p>
            <div class="score-picker" role="radiogroup" aria-label="Movie score">
              <button v-for="score in 10" :key="score" type="button" :class="{ selected: selectedScore === score }" :aria-pressed="selectedScore === score" @click="selectedScore = score">{{ score }}</button>
            </div>
            <p v-if="scoreError" class="form-error" role="alert">{{ scoreError }}</p>
            <p v-if="saveMessage" class="success-message" role="status">✓ {{ saveMessage }}</p>
            <button class="primary-button score-save" type="button" :disabled="saving || selectedScore === myScore" @click="saveScore">
              {{ saving ? 'Saving…' : myScore ? 'Update score' : 'Save score' }}
            </button>
          </aside>
        </div>
      </template>
    </main>
    <footer class="app-footer"><span>REELMARK</span><span>Movie data provided by OMDb</span></footer>
  </div>
</template>
