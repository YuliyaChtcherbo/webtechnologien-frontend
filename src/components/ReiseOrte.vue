<script setup lang="ts">
import { ref } from 'vue'
import type { OrtTyp, Reiseort } from '@/types'

const props = defineProps<{
  orte: Reiseort[]
  // Nur eigene Reisen dürfen geändert werden, bei anderen sieht man nur die Liste
  editable: boolean
  // Speichert die ganze Liste. Danach kommt die neue Liste über orte zurück.
  save: (orte: Reiseort[]) => Promise<void>
}>()

const typen: Record<OrtTyp, string> = {
  SEHENSWUERDIGKEIT: 'Sehenswürdigkeit',
  RESTAURANT: 'Restaurant',
  CAFE: 'Café',
}

const name = ref('')
const typ = ref<OrtTyp>('SEHENSWUERDIGKEIT')
const fehler = ref('')
const laeuft = ref(false)
// Zählt fehlgeschlagene Versuche, damit die Checkboxen danach wieder den gespeicherten Stand zeigen
const versuch = ref(0)

// Gibt zurück, ob das Speichern geklappt hat
async function speichern(orte: Reiseort[]) {
  fehler.value = ''
  laeuft.value = true
  try {
    await props.save(orte)
    return true
  } catch {
    fehler.value = 'Die Orte konnten nicht gespeichert werden.'
    versuch.value++
    return false
  } finally {
    laeuft.value = false
  }
}

async function hinzufuegen() {
  const neuerName = name.value.trim()
  if (!neuerName) {
    fehler.value = 'Bitte einen Namen eingeben.'
    return
  }
  const neuerOrt: Reiseort = { name: neuerName, typ: typ.value, besucht: false }
  if (await speichern([...props.orte, neuerOrt])) name.value = ''
}

function umschalten(index: number) {
  return speichern(
    props.orte.map((ort, i) => (i === index ? { ...ort, besucht: !ort.besucht } : ort)),
  )
}

function entfernen(index: number) {
  return speichern(props.orte.filter((_, i) => i !== index))
}
</script>

<template>
  <section class="card karte mt-3">
    <div class="card-body">
      <h2 class="h5 mb-3">Orte</h2>
      <p v-if="orte.length === 0" class="text-body-secondary">Noch keine Orte hinzugefügt.</p>
      <!-- Während des Speicherns gesperrt, damit sich zwei Änderungen nicht überschreiben -->
      <fieldset :disabled="laeuft || !editable">
        <ul class="list-unstyled">
          <li
            v-for="(ort, index) in orte"
            :key="`${index}-${versuch}`"
            class="d-flex align-items-center gap-2 mb-2"
          >
            <label class="form-check mb-0">
              <input
                class="form-check-input"
                type="checkbox"
                :checked="ort.besucht"
                @change="umschalten(index)"
              />
              <span class="form-check-label">{{ ort.name }}</span>
            </label>
            <span class="small text-body-secondary">{{ typen[ort.typ] }}</span>
            <button
              v-if="editable"
              type="button"
              class="btn btn-sm btn-outline-secondary ms-auto"
              :aria-label="`${ort.name} entfernen`"
              @click="entfernen(index)"
            >
              ✕
            </button>
          </li>
        </ul>
        <form v-if="editable" class="d-flex flex-wrap gap-2" @submit.prevent="hinzufuegen">
          <label class="visually-hidden" for="ort-name">Name des Ortes</label>
          <input
            id="ort-name"
            v-model="name"
            class="form-control w-auto flex-grow-1"
            placeholder="z. B. Hagia Sophia"
            maxlength="100"
          />
          <label class="visually-hidden" for="ort-typ">Typ</label>
          <select id="ort-typ" v-model="typ" class="form-select w-auto">
            <option v-for="(label, key) in typen" :key="key" :value="key">{{ label }}</option>
          </select>
          <button type="submit" class="btn btn-apricot">Hinzufügen</button>
        </form>
      </fieldset>
      <p v-if="fehler" class="text-danger mt-2 mb-0" role="alert">{{ fehler }}</p>
    </div>
  </section>
</template>
