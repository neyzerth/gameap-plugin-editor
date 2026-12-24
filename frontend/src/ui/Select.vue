<template>
  <component
    :is="ui.NSelect"
    v-if="ui.NSelect"
    class="gpe-nselect"
    :value="value"
    :options="naiveOptions"
    :placeholder="placeholder"
    :clearable="clearable"
    :filterable="filterable"
    :disabled="disabled"
    :loading="loading"
    :size="size"
    :consistent-menu-width="false"
    :menu-props="{ style: { minWidth: '190px' } }"
    @update:value="onUpdate"
  />
  <select
    v-else
    class="gpe-input"
    :value="value ?? ''"
    :disabled="disabled"
    :aria-label="placeholder"
    @change="onFallback"
  >
    <option v-if="placeholder" value="">{{ placeholder }}</option>
    <option v-for="o in naiveOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
  </select>
</template>

<script setup>
import { computed } from 'vue'
import { naive } from './naive.js'

// Dropdown that looks and behaves like the panel's NSelect (Task Scheduler):
// naive-ui theme, panel-styled menu teleported to body (so it is never
// clipped by the editor modal). Values here are never ''/null (the Auto
// sentinel is a real option), so naive's null-is-empty convention is safe.
const props = defineProps({
  value: { type: [String, Number], default: '' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '' },
  clearable: { type: Boolean, default: true },
  filterable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  size: { type: String, default: 'small' },
})
const emit = defineEmits(['update:value'])

const ui = naive()

const naiveOptions = computed(() =>
  props.options
    .filter((o) => o && o.value !== '' && o.value !== null && o.value !== undefined)
    .map((o) => ({ label: String(o.label ?? o.value), value: o.value })),
)

function onUpdate(value) {
  emit('update:value', value === null || value === undefined ? '' : value)
}

function onFallback(event) {
  emit('update:value', event.target.value)
}
</script>
