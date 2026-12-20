<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useAuth } from '@okta/okta-vue'
import type { Travel } from '@/types'

const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL

// Liste der Reisen aus der Datenbank
const items = ref<Travel[]>([])

// Eingeloggte Person: die E-Mail ist der Besitzer, der Name wird angezeigt
const $auth = useAuth()
const owner = ref('')
const ownerName = ref('')

// Formularfelder (über v-model mit den Inputs verbunden)
const ziel = ref('')
const startDatum = ref('')
const endDatum = ref('')
const status = ref(false)
const oeffentlich = ref(false)

// Filter für die Liste, '' bedeutet: alle anzeigen
const filterSichtbarkeit = ref<'' | 'privat' | 'oeffentlich'>('')
const filterStatus = ref<'' | 'geplant' | 'erledigt'>('')

// Nur die Reisen, die zu beiden Filtern passen
const filteredItems = computed(() =>
  items.value.filter(
    (travel) =>
      (filterSichtbarkeit.value === '' ||
        Boolean(travel.oeffentlich) === (filterSichtbarkeit.value === 'oeffentlich')) &&
      (filterStatus.value === '' || travel.status === (filterStatus.value === 'erledigt')),
  ),
)

// GET: eigene und öffentliche Reisen aus dem Backend laden
async function loadThings() {
  const response = await axios.get<Travel[]>(`${baseUrl}/travellings`, {
    params: { owner: owner.value },
  })
  items.value = response.data
}

// POST: neue Reise speichern, danach Liste neu laden
async function saveTravel() {
  if (!ziel.value || !startDatum.value || !endDatum.value) return

  const newTravel: Travel = {
    ziel: ziel.value,
    startDatum: startDatum.value,
    endDatum: endDatum.value,
    status: status.value,
    owner: owner.value,
    ownerName: ownerName.value,
    oeffentlich: oeffentlich.value,
  }
  await axios.post(`${baseUrl}/travellings`, newTravel)

  ziel.value = ''
  startDatum.value = ''
  endDatum.value = ''
  status.value = false
  oeffentlich.value = false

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
  <h2>Meine Reisen</h2>

  <form @submit.prevent="saveTravel">
    <input v-model="ziel" placeholder="Ziel" required />
    <input v-model="startDatum" placeholder="Start (TT.MM.JJJJ)" required />
    <input v-model="endDatum" placeholder="Ende (TT.MM.JJJJ)" required />
    <label>
      <input type="checkbox" v-model="oeffentlich" />
      öffentlich
    </label>
    <label>
      <input type="checkbox" v-model="status" />
      erledigt
    </label>
    <button type="submit">Hinzufügen</button>
  </form>

  <div class="filter">
    <label>
      Sichtbarkeit:
      <select v-model="filterSichtbarkeit" name="sichtbarkeit">
        <option value="">alle</option>
        <option value="privat">privat</option>
        <option value="oeffentlich">öffentlich</option>
      </select>
    </label>
    <label>
      Status:
      <select v-model="filterStatus" name="status">
        <option value="">alle</option>
        <option value="geplant">geplant</option>
        <option value="erledigt">erledigt</option>
      </select>
    </label>
  </div>

  <ul>
    <li v-for="item in filteredItems" :key="item.id">
      {{ item.ziel }}, {{ item.startDatum }} bis {{ item.endDatum }} ({{
        item.oeffentlich ? 'öffentlich' : 'privat'
      }}, {{ item.status ? 'erledigt' : 'geplant' }})
      {{ item.oeffentlich && item.ownerName ? `von ${item.ownerName}` : '' }}
      <button v-if="isOwn(item)" type="button" @click="deleteTravel(item)">Löschen</button>
    </li>
  </ul>
  <p v-if="items.length === 0">Noch keine Reisen gespeichert.</p>
  <p v-else-if="filteredItems.length === 0">Keine Reisen für diese Filter.</p>
</template>

<style scoped>
/* Checkboxen und Button stehen untereinander */
form label,
form button {
  display: block;
  width: fit-content;
  margin: 0.25rem 0;
}

/* Die beiden Filter stehen nebeneinander über der Liste */
.filter {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin: 1rem 0 0.5rem;
}
</style>
