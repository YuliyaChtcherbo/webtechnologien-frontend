<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios from 'axios'

const props = defineProps<{ ort: string }>()

type Ort = { name: string; latitude: number; longitude: number }
type Aktuell = { temperature_2m: number; weather_code: number }
type Wetter = { ort: string; temperatur: number; beschreibung: string }

const wetter = ref<Wetter | null>(null)
const fehler = ref(false)

// Wettercodes von Open-Meteo (WMO-Codes) in Text übersetzen
function beschreibung(code: number): string {
  if (code === 0) return 'klar'
  if (code <= 3) return 'bewölkt'
  if (code === 45 || code === 48) return 'Nebel'
  if (code >= 51 && code <= 67) return 'Regen'
  if (code >= 71 && code <= 77) return 'Schnee'
  if (code >= 80 && code <= 82) return 'Regenschauer'
  if (code === 85 || code === 86) return 'Schneeschauer'
  if (code >= 95) return 'Gewitter'
  return 'unbekannt'
}

onMounted(async () => {
  try {
    // 1. Stadtname -> Koordinaten
    const orte = await axios.get<{ results?: Ort[] }>(
      'https://geocoding-api.open-meteo.com/v1/search',
      { params: { name: props.ort, count: 1, language: 'de' } },
    )
    const ort = orte.data.results?.[0]
    if (!ort) {
      fehler.value = true
      return
    }

    // 2. Koordinaten -> aktuelles Wetter
    const antwort = await axios.get<{ current: Aktuell }>(
      'https://api.open-meteo.com/v1/forecast',
      {
        params: {
          latitude: ort.latitude,
          longitude: ort.longitude,
          current: 'temperature_2m,weather_code',
        },
      },
    )
    const aktuell = antwort.data.current
    wetter.value = {
      ort: ort.name,
      temperatur: aktuell.temperature_2m,
      beschreibung: beschreibung(aktuell.weather_code),
    }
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
