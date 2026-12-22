<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'

const props = defineProps<{ ort: string }>()
const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL

type Wetter = { ort: string; temperatur: number; beschreibung: string }
const wetter = ref<Wetter | null>(null)
const fehler = ref(false)

// Wetter für das Reiseziel vom eigenen Backend holen (das Backend fragt Open-Meteo)
onMounted(async () => {
  try {
    const response = await axios.get<Wetter>(`${baseUrl}/wetter`, { params: { ort: props.ort } })
    wetter.value = response.data
  } catch {
    fehler.value = true
  }
})
</script>

<template>
  <p v-if="wetter" class="wetter">
    🌤 Aktuell in {{ wetter.ort }}: {{ Math.round(wetter.temperatur) }} °C, {{ wetter.beschreibung }}
  </p>
  <p v-else-if="fehler" class="wetter">Wetter nicht verfügbar</p>
</template>

<style scoped>
.wetter {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  opacity: 0.8;
}
</style>
