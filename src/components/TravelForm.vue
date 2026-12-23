<script setup lang="ts">
import { ref } from 'vue'
import type { Travel } from '@/types'
import { pruefeReise } from '@/validierung'

const props = defineProps<{
  // Speichert die Reise. Die Elternkomponente übergibt ihre Funktion, die ans Backend schickt.
  save: (travel: Travel) => Promise<void>
  // Nur beim Bearbeiten: die bestehende Reise, mit der das Formular gefüllt wird
  travel?: Travel
}>()

// Formularfelder (über v-model mit den Inputs verbunden)
const ziel = ref(props.travel?.ziel ?? '')
const startDatum = ref(props.travel?.startDatum ?? '')
const endDatum = ref(props.travel?.endDatum ?? '')
const status = ref(props.travel?.status ?? false)
const oeffentlich = ref(props.travel?.oeffentlich ?? false)

const fehler = ref('')

async function submit() {
  const eingabe: Travel = {
    ziel: ziel.value.trim(),
    startDatum: startDatum.value.trim(),
    endDatum: endDatum.value.trim(),
    status: status.value,
    oeffentlich: oeffentlich.value,
  }

  fehler.value = pruefeReise(eingabe)
  if (fehler.value) return

  // Bei einem Fehler bleibt die Eingabe stehen
  try {
    await props.save(eingabe)
  } catch (error) {
    fehler.value = 'Die Reise konnte nicht gespeichert werden.'
    throw error
  }

  // Nur das Formular für neue Reisen wird danach geleert
  if (props.travel) return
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
      <h2 class="h5 card-title mb-3">{{ travel ? 'Reise bearbeiten' : 'Neue Reise' }}</h2>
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
      <p v-if="fehler" class="text-danger" role="alert">{{ fehler }}</p>
      <button type="submit" class="btn btn-apricot">
        {{ travel ? 'Speichern' : 'Hinzufügen' }}
      </button>
    </div>
  </form>
</template>
