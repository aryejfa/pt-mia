<script setup>
defineProps({ movie: { type: Object, required: true } })
</script>

<template>
  <RouterLink :to="`/movies/${movie.imdbID}`" class="movie-card">
    <div class="poster-wrap">
      <img
        v-if="movie.Poster && movie.Poster !== 'N/A'"
        :src="movie.Poster"
        :alt="`${movie.Title} poster`"
        loading="lazy"
        @error="$event.target.style.display = 'none'"
      />
      <div class="poster-placeholder" aria-hidden="true"><span>R</span></div>
      <span class="movie-type">{{ movie.Type || 'movie' }}</span>
    </div>
    <div class="card-copy">
      <h2>{{ movie.Title }}</h2>
      <p>{{ movie.Year }}</p>
      <span class="view-link">View details <span aria-hidden="true">↗</span></span>
    </div>
  </RouterLink>
</template>
