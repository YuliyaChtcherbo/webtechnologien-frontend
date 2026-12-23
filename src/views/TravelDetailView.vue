<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '@okta/okta-vue'
import axios, { type AxiosError } from 'axios'
import TravelForm from '@/components/TravelForm.vue'
import WetterAnzeige from '@/components/WetterAnzeige.vue'
import ReiseBewertung from '@/components/ReiseBewertung.vue'
import ReiseOrte from '@/components/ReiseOrte.vue'
import type { Bewertung, Reiseort, Travel } from '@/types'

// Die id kommt aus der Adresse, z. B. /reisen/12
const props = defineProps<{ id: string }>()

const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL
const auth = useAuth()

const travel = ref<Travel | null>(null)
const owner = ref('')
const fehler = ref('')
const bearbeiten = ref(false)

// Nur eigene Reisen dürfen bearbeitet werden
const isOwn = computed(() => (travel.value?.owner ?? '') === owner.value)

onMounted(async () => {
  try {
    const user = await auth.getUser()
    owner.value = user.email ?? ''
    const response = await axios.get<Travel>(`${baseUrl}/travellings/${props.id}`, {
      params: { owner: owner.value },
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

// PUT: Änderungen aus TravelForm speichern, danach wieder die Details anzeigen
async function updateTravel(eingabe: Travel) {
  const response = await axios.put<Travel>(`${baseUrl}/travellings/${props.id}`, eingabe, {
    params: { owner: owner.value },
  })
  travel.value = response.data
  bearbeiten.value = false
}
// PUT: Sterne aus ReiseBewertung speichern
async function saveBewertung(bewertung: Bewertung) {
  const response = await axios.put<Travel>(
    `${baseUrl}/travellings/${props.id}/bewertung`,
    bewertung,
    { params: { owner: owner.value } },
  )
  travel.value = response.data
}

// PUT: Liste aus ReiseOrte speichern
async function saveOrte(orte: Reiseort[]) {
  const response = await axios.put<Travel>(`${baseUrl}/travellings/${props.id}/orte`, orte, {
    params: { owner: owner.value },
  })
  travel.value = response.data
}
</script>

<template>
  <RouterLink to="/" class="d-inline-block mb-3">← Zurück zu allen Reisen</RouterLink>

  <div v-if="travel && bearbeiten">
    <TravelForm :travel="travel" :save="updateTravel" />
    <button type="button" class="btn btn-outline-secondary mt-3" @click="bearbeiten = false">
      Abbrechen
    </button>
  </div>
  <div v-else-if="travel" class="card karte">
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
      <button v-if="isOwn" type="button" class="btn btn-apricot mt-3" @click="bearbeiten = true">
        Bearbeiten
      </button>
    </div>
  </div>
  <p v-else-if="fehler">{{ fehler }}</p>
  <p v-else>Reise wird geladen …</p>
  <ReiseOrte
    v-if="travel && !bearbeiten && (isOwn || travel.orte?.length)"
    :orte="travel.orte ?? []"
    :editable="isOwn"
    :save="saveOrte"
  />
  <ReiseBewertung
    v-if="travel && !bearbeiten && travel.status && (isOwn || travel.bewertung)"
    :bewertung="travel.bewertung"
    :editable="isOwn"
    :save="saveBewertung"
  />
</template>
