<script setup lang="ts">
import { computed, inject, type Ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { useAuth } from '@okta/okta-vue'
import type { AuthState } from '@okta/okta-auth-js'
import HelloWorld from './components/HelloWorld.vue'

const $auth = useAuth()

// Login-Status von Okta, ändert sich automatisch nach Login und Logout
const authState = inject<Ref<AuthState | null>>('okta.authState')
const userName = computed(() => {
  const claims = authState?.value?.isAuthenticated ? authState.value.idToken?.claims : undefined
  return claims?.name ?? claims?.email
})

// Beendet auch die Sitzung bei Okta, danach geht es zurück zur App
async function logout() {
  await $auth.signOut()
}
</script>

<template>
  <header>
    <img alt="Vue logo" class="logo" src="@/assets/logo.svg" width="125" height="125" />

    <div class="wrapper">
      <HelloWorld msg="You did it!" />

      <nav>
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/about">About</RouterLink>
      </nav>

      <p v-if="userName" class="user">
        Eingeloggt als {{ userName }}
        <a href="#" @click.prevent="logout">Logout</a>
      </p>
    </div>
  </header>

  <RouterView />
</template>

<style scoped>
header {
  line-height: 1.5;
  max-height: 100vh;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  margin-top: 2rem;
}

nav a.router-link-exact-active {
  color: var(--color-text);
}

nav a.router-link-exact-active:hover {
  background-color: transparent;
}

nav a {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

nav a:first-of-type {
  border: 0;
}

.user {
  width: 100%;
  text-align: center;
}

@media (min-width: 1024px) {
  .user {
    text-align: left;
  }

  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }

  nav {
    text-align: left;
    margin-left: -1rem;
    font-size: 1rem;

    padding: 1rem 0;
    margin-top: 1rem;
  }
}
</style>
