<script setup lang="ts">
import { ref } from 'vue'
import type { Travel } from '@/types'

// Speichert die neue Reise. DynamicForm.vue übergibt dafür ihre Funktion, die ans Backend schickt.
const props = defineProps<{ save: (travel: Travel) => Promise<void> }>()

// Formularfelder (über v-model mit den Inputs verbunden)
const ziel = ref('')
const startDatum = ref('')
const endDatum = ref('')
const status = ref(false)
const oeffentlich = ref(false)

async function submit() {
  if (!ziel.value || !startDatum.value || !endDatum.value) return

  // Erst leeren, wenn das Speichern geklappt hat. Bei einem Fehler bleibt die Eingabe stehen.
  await props.save({
    ziel: ziel.value,
    startDatum: startDatum.value,
    endDatum: endDatum.value,
    status: status.value,
    oeffentlich: oeffentlich.value,
  })

  ziel.value = ''
  startDatum.value = ''
  endDatum.value = ''
  status.value = false
  oeffentlich.value = false
}
</script>

<template>
  <form class="card karte" @submit.prevent="submit">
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
</template>
