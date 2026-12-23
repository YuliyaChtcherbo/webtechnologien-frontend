<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '@okta/okta-vue'
import axios, { type AxiosError } from 'axios'
import WetterAnzeige from '@/components/WetterAnzeige.vue'
import type { Travel } from '@/types'

// Die id kommt aus der Adresse, z. B. /reisen/12
const props = defineProps<{ id: string }>()

const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL
const auth = useAuth()

const travel = ref<Travel | null>(null)
const fehler = ref('')

onMounted(async () => {
  try {
    const user = await auth.getUser()
    const response = await axios.get<Travel>(`${baseUrl}/travellings/${props.id}`, {
      params: { owner: user.email ?? '' },
    })
    travel.value = response.data
  } catch (error) {
    const status = (error as AxiosError).response?.status
    fehler.value =
      status === 404 || status === 400
        ? 'Reise nicht gefunden.'
        : 'Die Reise konnte nicht geladen werden.'
  }
})
</script>

<template>
  <RouterLink to="/" class="d-inline-block mb-3">← Zurück zu allen Reisen</RouterLink>

  <div v-if="travel" class="card karte">
    <div class="card-body">
      <h1 class="h2 mb-3">{{ travel.ziel }}</h1>
      <dl class="mb-0">
        <dt>Zeitraum</dt>
        <dd>{{ travel.startDatum }} bis {{ travel.endDatum }}</dd>
        <dt>Status</dt>
        <dd>{{ travel.status ? 'erledigt' : 'geplant' }}</dd>
        <dt>Sichtbarkeit</dt>
        <dd>{{ travel.oeffentlich ? 'öffentlich' : 'privat' }}</dd>
        <template v-if="travel.ownerName">
          <dt>Angelegt von</dt>
          <dd>{{ travel.ownerName }}</dd>
        </template>
      </dl>
      <WetterAnzeige v-if="!travel.status" :ort="travel.ziel" />
    </div>
  </div>
  <p v-else-if="fehler">{{ fehler }}</p>
  <p v-else>Reise wird geladen …</p>
</template>
