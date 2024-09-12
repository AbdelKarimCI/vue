<template>
  <header class="page-header">
    <div>
      <h1>{{ title }}</h1>
      <p v-if="subtitle" class="page-subtitle">{{ subtitle }}</p>
    </div>
    <div class="toolbar">
      <slot />
    </div>
  </header>
</template>

<script setup>
const {
  title,
  subtitle = ''
} = defineProps({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String
  }
});

defineSlots<{
  default?: () => unknown;
}>();
</script>
