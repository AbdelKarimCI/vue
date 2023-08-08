<template>
  <label class="stack-sm" :for="inputId">
    <span class="section-title">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="text-muted">*</span>
    </span>
    <input
      :id="inputId"
      v-model="modelValue"
      v-bind="attrs"
      class="shadowed"
      :type="type"
      :required="required"
      :placeholder="placeholder"
      :autofocus="autofocus"
    />
    <p v-if="error" class="alert text-small">{{ error }}</p>
    <p v-else-if="hint || slots.hint" class="text-muted text-small">
      <slot name="hint">
        {{ hint }}
      </slot>
    </p>
  </label>
</template>

<script setup>
import { computed, useAttrs, useId } from 'vue';

defineOptions({
  inheritAttrs: false
});

const props = withDefaults(
  defineProps({
    label: {
      type: String,
      required: true
    },
    type: {
      type: String,
      default: 'text'
    },
    id: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: ''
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
    autofocus: {
      type: Boolean,
      default: false
    }
  }),
  {
    placeholder: ''
  }
);

const modelValue = defineModel({
  local: 'modelValue',
  default: ''
});

const slots = defineSlots();
const attrs = useAttrs();
const uid = useId();

const inputId = computed(() => props.id || `field-${uid}`);
</script>

<style scoped>
input {
  font: inherit;
  padding: 0.6rem 0.85rem;
  border-radius: 0.85rem;
  border: 1px solid rgba(15, 23, 42, 0.12);
  background: #fff;
  outline: none;
  transition: border 0.2s ease, box-shadow 0.2s ease;
}

input:focus {
  border-color: rgba(14, 116, 144, 0.6);
  box-shadow: 0 0 0 3px rgba(14, 116, 144, 0.15);
}
</style>
