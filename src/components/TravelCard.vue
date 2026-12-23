<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { Travel } from '@/types'


defineProps<{
  travel: Travel
  // Nur eigene Reisen dürfen gelöscht werden
  deletable: boolean
}>()

// Meldet den Klick auf Löschen, DynamicForm.vue fragt nach und löscht
defineEmits<{ delete: [] }>()
</script>

<template>
  <li class="card karte">
    <div class="card-body d-flex justify-content-between align-items-center gap-3">
      <div>
        <h3 class="h5 mb-1">{{ travel.ziel }}</h3>
        <div class="text-body-secondary small">
          {{ travel.startDatum }} bis {{ travel.endDatum }}
        </div>
        <div class="d-flex flex-wrap align-items-center gap-2 mt-2">
          <span
            class="badge rounded-pill"
            :class="travel.oeffentlich ? 'markierung-oeffentlich' : 'markierung-privat'"
          >
            {{ travel.oeffentlich ? 'öffentlich' : 'privat' }}
          </span>
          <span
            class="badge rounded-pill"
            :class="travel.status ? 'markierung-erledigt' : 'markierung-geplant'"
          >
            {{ travel.status ? 'erledigt' : 'geplant' }}
          </span>
          <span v-if="travel.oeffentlich && travel.ownerName" class="small text-body-secondary">
            von {{ travel.ownerName }}
          </span>
        </div>
      </div>
      <div class="d-flex flex-wrap justify-content-end gap-2">
        <RouterLink :to="`/reisen/${travel.id}`" class="btn btn-sm btn-outline-secondary">
          Details
        </RouterLink>
        <button
          v-if="deletable"
          type="button"
          class="btn btn-sm btn-danger"
          @click="$emit('delete')"
        >
          Löschen
        </button>
      </div>
    </div>
  </li>
</template>

<style scoped>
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
