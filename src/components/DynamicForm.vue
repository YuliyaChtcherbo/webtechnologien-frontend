<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useAuth } from '@okta/okta-vue'
import TravelForm from './TravelForm.vue'
import TravelFilter from './TravelFilter.vue'
import TravelCard from './TravelCard.vue'
import type { SichtbarkeitFilter, StatusFilter, Travel } from '@/types'
import { toIsoDatum, vergleicheDatum } from '@/datum'

const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL

// Liste der Reisen aus der Datenbank
const items = ref<Travel[]>([])

// Eingeloggte Person: die E-Mail ist der Besitzer, der Name wird angezeigt
const $auth = useAuth()
const owner = ref('')
const ownerName = ref('')

// Filter für die Liste, über v-model mit TravelFilter verbunden
const filterSichtbarkeit = ref<SichtbarkeitFilter>('')
const filterStatus = ref<StatusFilter>('')
const filterVon = ref('')
const filterBis = ref('')

// Passt die Reise in den Zeitraum? Sie muss ihn nur berühren, nicht ganz darin liegen.
function imZeitraum(travel: Travel) {
  if (!filterVon.value && !filterBis.value) return true

  const start = toIsoDatum(travel.startDatum)
  const ende = toIsoDatum(travel.endDatum)
  // Reisen ohne gültiges Datum passen zu keinem Zeitraum
  if (!start || !ende) return false

  return (
    (!filterVon.value || ende >= filterVon.value) && (!filterBis.value || start <= filterBis.value)
  )
}

// Nur die Reisen, die zu allen Filtern passen, nach Datum sortiert: zuerst die alten, dann die neuen.
// Bei gleichem Start entscheidet das Ende. filter() liefert ein neues Array, items bleibt also unverändert.
const filteredItems = computed(() =>
  items.value
    .filter(
      (travel) =>
        (filterSichtbarkeit.value === '' ||
          Boolean(travel.oeffentlich) === (filterSichtbarkeit.value === 'oeffentlich')) &&
        (filterStatus.value === '' || travel.status === (filterStatus.value === 'erledigt')) &&
        imZeitraum(travel),
    )
    .sort(
      (a, b) =>
        vergleicheDatum(a.startDatum, b.startDatum) || vergleicheDatum(a.endDatum, b.endDatum),
    ),
)

// GET: eigene und öffentliche Reisen aus dem Backend laden
async function loadThings() {
  const response = await axios.get<Travel[]>(`${baseUrl}/travellings`, {
    params: { owner: owner.value },
  })
  items.value = response.data
}

// POST: neue Reise aus TravelForm mit der eingeloggten Person speichern, danach Liste neu laden
async function saveTravel(travel: Travel) {
  await axios.post(`${baseUrl}/travellings`, {
    ...travel,
    owner: owner.value,
    ownerName: ownerName.value,
  })
  await loadThings()
}

// DELETE: Reise nach Rückfrage löschen, danach Liste neu laden
// (auch bei einem Fehler, z. B. 404, wenn die Reise schon gelöscht wurde)
async function deleteTravel(travel: Travel) {
  if (!window.confirm(`Reise nach ${travel.ziel} wirklich löschen?`)) return

  try {
    await axios.delete(`${baseUrl}/travellings/${travel.id}`)
  } finally {
    await loadThings()
  }
}

// Öffentliche Reisen von anderen darf man sehen, aber nicht löschen
function isOwn(travel: Travel) {
  return (travel.owner ?? '') === owner.value
}

// Erst die eingeloggte Person von Okta holen, dann ihre Reisen laden
onMounted(async () => {
  const user = await $auth.getUser()
  owner.value = user.email ?? ''
  ownerName.value = user.name ?? ''
  await loadThings()
})
</script>

<template>
  <h1 class="h3 mb-4">Meine Reisen</h1>

  <TravelForm class="mb-4" :save="saveTravel" />

  <TravelFilter
    v-model:sichtbarkeit="filterSichtbarkeit"
    v-model:status="filterStatus"
    v-model:von="filterVon"
    v-model:bis="filterBis"
    class="mb-3"
  />

  <ul class="list-unstyled d-grid gap-3">
    <TravelCard
      v-for="item in filteredItems"
      :key="item.id"
      :travel="item"
      :deletable="isOwn(item)"
      @delete="deleteTravel(item)"
    />
  </ul>
  <p v-if="items.length === 0" class="text-body-secondary">Noch keine Reisen gespeichert.</p>
  <p v-else-if="filteredItems.length === 0" class="text-body-secondary">
    Keine Reisen für diese Filter.
  </p>
</template>
