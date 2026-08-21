<script setup>
import { useRouter } from 'vue-router'
import { useAuth } from '../stores/auth.js'

const router = useRouter()
const auth = useAuth()

function logout() {
  auth.clearSession()
  router.replace('/login')
}
</script>

<template>
  <header class="app-header">
    <RouterLink to="/movies" class="brand" aria-label="Reelmark home">
      <span class="brand-mark" aria-hidden="true">R</span>
      <span>REELMARK</span>
    </RouterLink>
    <div class="header-actions">
      <span class="signed-in">{{ auth.state.user?.email }}</span>
      <button class="text-button" type="button" @click="logout">Sign out</button>
    </div>
  </header>
</template>
