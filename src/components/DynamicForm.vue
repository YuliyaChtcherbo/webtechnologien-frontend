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
  <h1 class="h3 mb-4">Meine Reisen</h1>

  <form class="card karte mb-4" @submit.prevent="saveTravel">
    <div class="card-body">
      <h2 class="h5 card-title mb-3">Neue Reise</h2>
      <div class="row g-2 mb-3">
        <div class="col-md-4">
          <label class="visually-hidden" for="ziel">Ziel</label>
          <input id="ziel" v-model="ziel" class="form-control" placeholder="Ziel" required />
        </div>
        <div class="col-md-4">
          <label class="visually-hidden" for="start">Start</label>
          <input
            id="start"
            v-model="startDatum"
            class="form-control"
            placeholder="Start (TT.MM.JJJJ)"
            required
          />
        </div>
        <div class="col-md-4">
          <label class="visually-hidden" for="ende">Ende</label>
          <input
            id="ende"
            v-model="endDatum"
            class="form-control"
            placeholder="Ende (TT.MM.JJJJ)"
            required
          />
        </div>
      </div>
      <div class="mb-3">
        <label class="form-check form-check-inline">
          <input v-model="oeffentlich" class="form-check-input" type="checkbox" />
          <span class="form-check-label">öffentlich</span>
        </label>
        <label class="form-check form-check-inline">
          <input v-model="status" class="form-check-input" type="checkbox" />
          <span class="form-check-label">erledigt</span>
        </label>
      </div>
      <button type="submit" class="btn btn-apricot">Hinzufügen</button>
    </div>
  </form>

  <div class="card karte mb-3">
    <div class="card-body d-flex flex-wrap align-items-center gap-3 py-2">
      <span class="fw-semibold">Filter</span>
      <label class="d-flex align-items-center gap-2">
        Sichtbarkeit
        <select v-model="filterSichtbarkeit" name="sichtbarkeit" class="form-select form-select-sm">
          <option value="">alle</option>
          <option value="privat">privat</option>
          <option value="oeffentlich">öffentlich</option>
        </select>
      </label>
      <label class="d-flex align-items-center gap-2">
        Status
        <select v-model="filterStatus" name="status" class="form-select form-select-sm">
          <option value="">alle</option>
          <option value="geplant">geplant</option>
          <option value="erledigt">erledigt</option>
        </select>
      </label>
    </div>
  </div>

  <ul class="list-unstyled d-grid gap-3">
    <li v-for="item in filteredItems" :key="item.id" class="card karte">
      <div class="card-body d-flex justify-content-between align-items-center gap-3">
        <div>
          <h3 class="h5 mb-1">{{ item.ziel }}</h3>
          <div class="text-body-secondary small">{{ item.startDatum }} bis {{ item.endDatum }}</div>
          <div class="d-flex flex-wrap align-items-center gap-2 mt-2">
            <span
              class="badge rounded-pill"
              :class="item.oeffentlich ? 'markierung-oeffentlich' : 'markierung-privat'"
            >
              {{ item.oeffentlich ? 'öffentlich' : 'privat' }}
            </span>
            <span
              class="badge rounded-pill"
              :class="item.status ? 'markierung-erledigt' : 'markierung-geplant'"
            >
              {{ item.status ? 'erledigt' : 'geplant' }}
            </span>
            <span v-if="item.oeffentlich && item.ownerName" class="small text-body-secondary">
              von {{ item.ownerName }}
            </span>
          </div>
        </div>
        <button
          v-if="isOwn(item)"
          type="button"
          class="btn btn-sm btn-danger"
          @click="deleteTravel(item)"
        >
          Löschen
        </button>
      </div>
    </li>
  </ul>
  <p v-if="items.length === 0" class="text-body-secondary">Noch keine Reisen gespeichert.</p>
  <p v-else-if="filteredItems.length === 0" class="text-body-secondary">
    Keine Reisen für diese Filter.
  </p>
</template>

<style scoped>
/* Kästen und Karten: weiß auf Sand, mit dem Rand der Palette.
   --bs-body-bg macht auch die Eingabefelder darin weiß. */
.karte {
  --bs-body-bg: #fff;
  background-color: var(--bs-body-bg);
  border-color: var(--urlaub-rand);
  border-radius: 0.75rem;
}

/* Farbige Markierungen für Sichtbarkeit und Status */
.markierung-oeffentlich {
  background-color: var(--urlaub-lila-hell);
  color: var(--urlaub-lila-text);
}

.markierung-privat {
  background-color: var(--urlaub-grau-hell);
  color: var(--urlaub-grau-text);
}

.markierung-geplant {
  background-color: var(--urlaub-apricot-hell);
  color: var(--urlaub-apricot-text);
}

.markierung-erledigt {
  background-color: var(--urlaub-gold-hell);
  color: var(--urlaub-gold-text);
}

.badge {
  font-weight: 500;
}
</style>
