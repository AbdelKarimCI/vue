<template>
  <label class="stack-sm" :for="selectId">
    <span class="section-title">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="text-muted">*</span>
    </span>
    <select
      :id="selectId"
      v-model="modelValue"
      class="shadowed"
      :required="required"
      @change="markDirty"
    >
      <option disabled value="">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
    <p v-if="error" class="alert text-small">{{ error }}</p>
    <p v-else-if="hint || slots.hint" class="text-muted text-small">
      <slot name="hint">
        {{ hint }}
      </slot>
    </p>
  </label>
</template>

<script setup>
import { computed, useId } from 'vue';

defineOptions({
  inheritAttrs: false
});

const props = withDefaults(
  defineProps({
    label: {
      type: String,
      required: true
    },
    id: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: 'Selectionner'
    },
    required: {
      type: Boolean,
      default: false
    },
    error: {
      type: String,
      default: ''
    },
    hint: {
      type: String,
      default: ''
    },
    options: {
      type: Array,
      default: () => []
    }
  }),
  {}
);

const modelValue = defineModel({
  local: 'modelValue',
  default: '',
  set(value) {
    if (typeof value === 'string') {
      return value.trim();
    }
    return value ?? '';
  },
  get(value) {
    return value ?? '';
  }
});

const dirtyModel = defineModel('dirty', {
  default: false
});

const slots = defineSlots();
const uid = useId();
const selectId = computed(() => props.id || `select-${uid}`);

function markDirty() {
  dirtyModel.value = true;
}
</script>

<style scoped>
select {
  font: inherit;
  padding: 0.6rem 0.85rem;
  border-radius: 0.85rem;
  border: 1px solid rgba(15, 23, 42, 0.14);
  background: #fff;
  outline: none;
  transition: border 0.2s ease, box-shadow 0.2s ease;
}

select:focus {
  border-color: rgba(14, 116, 144, 0.6);
  box-shadow: 0 0 0 3px rgba(14, 116, 144, 0.15);
}
</style>
