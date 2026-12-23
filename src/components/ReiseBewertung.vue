<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Bewertung } from '@/types'

const props = defineProps<{
  bewertung?: Bewertung | null
  // Nur eigene Reisen dürfen bewertet werden, bei anderen sieht man nur die Sterne
  editable: boolean
  save: (bewertung: Bewertung) => Promise<void>
}>()

const kategorien: { key: keyof Bewertung; label: string }[] = [
  { key: 'essen', label: 'Essen' },
  { key: 'sehenswuerdigkeiten', label: 'Sehenswürdigkeiten' },
  { key: 'preisLeistung', label: 'Preis-Leistung' },
  { key: 'unterkunft', label: 'Unterkunft' },
  { key: 'atmosphaere', label: 'Atmosphäre' },
]

// 0 bedeutet: noch keine Sterne vergeben
const sterne = ref<Bewertung>({
  essen: 0,
  sehenswuerdigkeiten: 0,
  preisLeistung: 0,
  unterkunft: 0,
  atmosphaere: 0,
  ...props.bewertung,
})
const meldung = ref('')

const vollstaendig = computed(() => kategorien.every(({ key }) => sterne.value[key] > 0))

// Durchschnitt aller Kategorien mit einer Nachkommastelle, z. B. 4,2
const gesamt = computed(() => {
  const summe = kategorien.reduce((wert, { key }) => wert + sterne.value[key], 0)
  return (summe / kategorien.length).toFixed(1).replace('.', ',')
})

function waehle(key: keyof Bewertung, anzahl: number) {
  sterne.value[key] = anzahl
  meldung.value = ''
}

async function speichern() {
  try {
    await props.save({ ...sterne.value })
    meldung.value = 'Bewertung gespeichert.'
  } catch (error) {
    meldung.value = 'Die Bewertung konnte nicht gespeichert werden.'
    throw error
  }
}
</script>

<template>
  <section class="card karte mt-3">
    <div class="card-body">
      <h2 class="h5 mb-3">Bewertung</h2>
      <div
        v-for="{ key, label } in kategorien"
        :key="key"
        class="d-flex justify-content-between align-items-center zeile"
      >
        <span>{{ label }}</span>
        <span v-if="editable">
          <button
            v-for="n in 5"
            :key="n"
            type="button"
            class="stern"
            :aria-label="`${label}: ${n} von 5 Sternen`"
            :aria-pressed="sterne[key] === n"
            @click="waehle(key, n)"
          >
            {{ n <= sterne[key] ? '★' : '☆' }}
          </button>
        </span>
        <span v-else class="stern" role="img" :aria-label="`${sterne[key]} von 5 Sternen`">
          {{ '★'.repeat(sterne[key]) + '☆'.repeat(5 - sterne[key]) }}
        </span>
      </div>
      <p v-if="vollstaendig" class="fw-bold mt-3 mb-0">Gesamt: {{ gesamt }} von 5</p>
      <template v-if="editable">
        <button
          type="button"
          class="btn btn-apricot mt-3"
          :disabled="!vollstaendig"
          @click="speichern"
        >
          Bewertung speichern
        </button>
        <p v-if="meldung" class="mt-2 mb-0" role="status">{{ meldung }}</p>
      </template>
    </div>
  </section>
</template>

<style scoped>
.zeile {
  max-width: 26rem;
}

.stern {
  border: 0;
  background: none;
  padding: 0 0.15rem;
  font-size: 1.4rem;
  color: var(--urlaub-gold-text);
}
</style>
