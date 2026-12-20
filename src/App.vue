<script setup lang="ts">
import { computed, inject, ref, type Ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { useAuth } from '@okta/okta-vue'
import type { AuthState } from '@okta/okta-auth-js'

const $auth = useAuth()

// Login-Status von Okta, ändert sich automatisch nach Login und Logout
const authState = inject<Ref<AuthState | null>>('okta.authState')
const userName = computed(() => {
  const claims = authState?.value?.isAuthenticated ? authState.value.idToken?.claims : undefined
  return claims?.name ?? claims?.email
})

// Auf kleinen Bildschirmen ist das Menü zugeklappt und öffnet sich per Button
const menuOpen = ref(false)

// Beendet auch die Sitzung bei Okta, danach geht es zurück zur App
async function logout() {
  await $auth.signOut()
}
</script>

<template>
  <nav class="navbar navbar-expand-md bg-primary" data-bs-theme="dark">
    <div class="container seite">
      <RouterLink class="navbar-brand fw-semibold" to="/">Urlaubsplaner</RouterLink>
      <button
        class="navbar-toggler"
        type="button"
        aria-controls="hauptmenue"
        :aria-expanded="menuOpen"
        aria-label="Menü öffnen"
        @click="menuOpen = !menuOpen"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div id="hauptmenue" class="collapse navbar-collapse" :class="{ show: menuOpen }">
        <div class="navbar-nav me-auto">
          <RouterLink class="nav-link" active-class="active" to="/" @click="menuOpen = false">
            Home
          </RouterLink>
          <RouterLink class="nav-link" active-class="active" to="/about" @click="menuOpen = false">
            About
          </RouterLink>
        </div>

        <div v-if="userName" class="user d-flex align-items-center gap-2 py-2 py-md-0">
          <span class="navbar-text">Eingeloggt als {{ userName }}</span>
          <button type="button" class="btn btn-sm btn-outline-light" @click="logout">Logout</button>
        </div>
      </div>
    </div>
  </nav>

  <main class="container seite py-4">
    <RouterView />
  </main>
</template>
