import { createRouter, createWebHistory } from 'vue-router'
import { LoginCallback, navigationGuard } from '@okta/okta-vue'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: '/reisen/:id',
      name: 'reise',
      component: () => import('../views/TravelDetailView.vue'),
      // Übergibt die id aus der Adresse als Prop
      props: true,
      meta: { requiresAuth: true },
    },
    {
      // Hierhin schickt Okta nach dem Login zurück
      path: '/login/callback',
      component: LoginCallback,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },
  ],
})

// Seiten mit requiresAuth nur für eingeloggte Personen, sonst weiter zur Login-Seite von Okta
router.beforeEach(navigationGuard)

export default router
