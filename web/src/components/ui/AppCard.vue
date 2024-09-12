<template>
  <section class="card">
    <header v-if="title || subtitle" class="panel-head">
      <div>
        <h2 v-if="title" class="panel-title">{{ title }}</h2>
        <p v-if="subtitle" class="panel-subtitle">{{ subtitle }}</p>
      </div>
      <div class="toolbar">
        <slot name="actions" />
      </div>
    </header>
    <div class="panel-body">
      <slot />
    </div>
    <footer v-if="footnote || slots.footnote" class="panel-footer">
      <slot name="footnote">
        {{ footnote }}
      </slot>
    </footer>
  </section>
</template>

<script setup>
const {
  title = '',
  subtitle = '',
  footnote = ''
} = defineProps({
  title: {
    type: String
  },
  subtitle: {
    type: String
  },
  footnote: {
    type: String
  }
});

const slots = defineSlots();

defineOptions({
  name: 'AppCard'
});
</script>
