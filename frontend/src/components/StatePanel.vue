<script setup>
defineProps({ icon: String, title: String, message: String })
</script>

<template>
  <section class="state-panel" role="status">
    <span class="state-icon" aria-hidden="true">{{ icon }}</span>
    <h2>{{ title }}</h2>
    <p>{{ message }}</p>
    <slot />
  </section>
</template>
