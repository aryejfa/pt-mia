<script setup>
defineProps({ page: Number, totalPages: Number })
defineEmits(['change'])
</script>

<template>
  <nav class="pagination" aria-label="Search result pages">
    <button type="button" :disabled="page <= 1" @click="$emit('change', page - 1)">← Previous</button>
    <span>Page <strong>{{ page }}</strong> of {{ totalPages }}</span>
    <button type="button" :disabled="page >= totalPages" @click="$emit('change', page + 1)">Next →</button>
  </nav>
</template>
