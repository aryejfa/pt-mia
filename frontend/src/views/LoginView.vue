<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { apiRequest } from '../api/client.js'
import { useAuth } from '../stores/auth.js'

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const route = useRoute()
const router = useRouter()
const auth = useAuth()

async function submit() {
  error.value = ''
  if (!email.value.trim() || !password.value) {
    error.value = 'Enter both your email and password.'
    return
  }
  loading.value = true
  try {
    const result = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: email.value.trim(), password: password.value })
    })
    auth.setSession(result.data)
    const destination = typeof route.query.redirect === 'string' ? route.query.redirect : '/movies'
    await router.replace(destination.startsWith('/') ? destination : '/movies')
  } catch (requestError) {
    error.value = requestError.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-visual" aria-hidden="true">
      <div class="visual-grain"></div>
      <div class="login-quote">
        <span class="eyebrow">YOUR PERSONAL FILM ARCHIVE</span>
        <blockquote>“The stuff that dreams are made of.”</blockquote>
        <p>— The Maltese Falcon, 1941</p>
      </div>
    </section>
    <section class="login-panel">
      <div class="login-form-wrap">
        <div class="brand login-brand"><span class="brand-mark">R</span><span>REELMARK</span></div>
        <div class="login-heading">
          <span class="eyebrow">WELCOME BACK</span>
          <h1>Sign in to your<br />film collection.</h1>
          <p>Search, discover, and keep track of the films that stay with you.</p>
        </div>
        <form @submit.prevent="submit">
          <label for="email">Email address</label>
          <input id="email" v-model="email" type="email" autocomplete="email" placeholder="you@example.com" :disabled="loading" />
          <label for="password">Password</label>
          <input id="password" v-model="password" type="password" autocomplete="current-password" placeholder="Enter your password" :disabled="loading" />
          <p v-if="error" class="form-error" role="alert">{{ error }}</p>
          <button class="primary-button login-button" type="submit" :disabled="loading">
            <span v-if="loading" class="spinner small"></span>
            {{ loading ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>
        <p class="login-footnote">A private space for your cinematic memory.</p>
      </div>
    </section>
  </main>
</template>
