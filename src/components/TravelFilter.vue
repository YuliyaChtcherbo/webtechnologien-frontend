<script setup lang="ts">
import type { SichtbarkeitFilter, StatusFilter } from '@/types'

// Alle Filter sind über v-model mit DynamicForm.vue verbunden
const sichtbarkeit = defineModel<SichtbarkeitFilter>('sichtbarkeit', { default: '' })
const status = defineModel<StatusFilter>('status', { default: '' })

// Zeitraum im Format JJJJ-MM-TT, wie ihn die Datumsfelder liefern; '' bedeutet: offen
const von = defineModel<string>('von', { default: '' })
const bis = defineModel<string>('bis', { default: '' })
</script>

<template>
  <div class="card karte">
    <div class="card-body d-flex flex-wrap align-items-center gap-3 py-2">
      <span class="fw-semibold">Filter</span>
      <label class="d-flex align-items-center gap-2">
        Sichtbarkeit
        <select v-model="sichtbarkeit" name="sichtbarkeit" class="form-select form-select-sm">
          <option value="">alle</option>
          <option value="privat">privat</option>
          <option value="oeffentlich">öffentlich</option>
        </select>
      </label>
      <label class="d-flex align-items-center gap-2">
        Status
        <select v-model="status" name="status" class="form-select form-select-sm">
          <option value="">alle</option>
          <option value="geplant">geplant</option>
          <option value="erledigt">erledigt</option>
        </select>
      </label>
      <!-- Von und Bis bleiben zusammen, wenn die Zeile umbricht -->
      <div class="d-flex flex-wrap align-items-center gap-3">
        <label class="d-flex align-items-center gap-2">
          Von
          <input v-model="von" type="date" name="von" class="form-control form-control-sm" />
        </label>
        <label class="d-flex align-items-center gap-2">
          Bis
          <input v-model="bis" type="date" name="bis" class="form-control form-control-sm" />
        </label>
      </div>
    </div>
  </div>
</template>
