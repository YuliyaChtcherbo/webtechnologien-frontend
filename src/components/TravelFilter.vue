<script setup lang="ts">
import type { SichtbarkeitFilter, StatusFilter } from '@/types'

// Beide Filter sind über v-model mit DynamicForm.vue verbunden
const sichtbarkeit = defineModel<SichtbarkeitFilter>('sichtbarkeit', { default: '' })
const status = defineModel<StatusFilter>('status', { default: '' })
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
    </div>
  </div>
</template>
