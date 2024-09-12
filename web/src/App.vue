<template>
  <div class="app-shell">
    <aside class="app-sidebar">
      <span class="app-brand">Suite Facturation</span>
      <nav>
        <ul class="nav-list">
          <li v-for="item in navItems" :key="item.to">
            <RouterLink class="nav-link" :to="item.to">
              <span aria-hidden="true">{{ item.icon }}</span>
              <span>{{ item.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
    </aside>
    <main class="app-main">
      <RouterView v-slot="{ Component }">
        <Suspense>
          <component :is="Component" />
          <template #fallback>
            <div class="suspense-fallback">
              Chargement des vues Vue 3.5...
            </div>
          </template>
        </Suspense>
      </RouterView>
    </main>
    <Teleport defer to="body">
      <div v-if="toasts.length" class="toast-stack" role="status" aria-live="polite">
        <article
          v-for="toast in toasts"
          :key="toast.id"
          class="toast"
          :data-variant="toast.variant"
          role="alert"
        >
          <header class="toast-header">
            <span class="toast-icon" aria-hidden="true">{{ toast.icon }}</span>
            <strong class="toast-title">{{ toast.title }}</strong>
            <button
              class="toast-close"
              type="button"
              :aria-label="`Fermer ${toast.title}`"
              @click="dismissToast(toast.id)"
            >
              x
            </button>
          </header>
          <p class="toast-message">
            {{ toast.message }}
          </p>
        </article>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useBillingStore } from '@/stores/billing';

defineOptions({
  name: 'AppRoot'
});

const navItems = [
  { to: '/dashboard', label: 'Tableau de bord', icon: '[DB]' },
  { to: '/clients', label: 'Clients', icon: '[CL]' },
  { to: '/produits', label: 'Produits', icon: '[PR]' },
  { to: '/factures', label: 'Factures', icon: '[FA]' }
];

const toasts = ref([]);
const timers = new Map();

const store = useBillingStore();
const { meta } = storeToRefs(store);

function createToastId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `toast-${Date.now().toString(36)}-${Math.random().toString(16).slice(2)}`;
}

function scheduleDismiss(id, duration = 6000) {
  const timer = setTimeout(() => {
    dismissToast(id);
  }, duration);
  timers.set(id, timer);
}

function pushToast(payload) {
  const toast = {
    id: createToastId(),
    title: payload.title,
    message: payload.message,
    variant: payload.variant || 'info',
    icon: payload.icon || '**'
  };
  toasts.value.push(toast);
  scheduleDismiss(toast.id, payload.duration);
}

function dismissToast(id) {
  const index = toasts.value.findIndex((toast) => toast.id === id);
  if (index !== -1) {
    toasts.value.splice(index, 1);
  }
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
}

let metaToastDisplayed = false;

onMounted(() => {
  pushToast({
    title: 'Vue 3.5',
    message: 'Suite facturation propulsee par Vue 3.5 "Tengen Toppa Gurren Lagann".',
    icon: '>>'
  });
});

watch(
  () => meta.value,
  (value) => {
    if (metaToastDisplayed || !value) {
      return;
    }
    if (value.features && value.features.length) {
      metaToastDisplayed = true;
      pushToast({
        title: 'Nouveautes',
        message: `Demo: ${value.features.slice(0, 2).join(', ')}.`,
        icon: '++'
      });
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  timers.forEach((timer) => clearTimeout(timer));
  timers.clear();
});
</script>

<style scoped>
.toast-stack {
  position: fixed;
  inset: auto 1.5rem 1.5rem auto;
  display: grid;
  gap: 0.75rem;
  max-width: min(24rem, calc(100vw - 2rem));
  z-index: 40;
}

.toast {
  position: relative;
  display: grid;
  gap: 0.5rem;
  padding: 0.85rem 1rem;
  border-radius: 0.9rem;
  background: rgba(15, 23, 42, 0.96);
  color: #f8fafc;
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.35);
  border: 1px solid rgba(96, 165, 250, 0.35);
}

.toast[data-variant='success'] {
  border-color: rgba(74, 222, 128, 0.45);
}

.toast[data-variant='warning'] {
  border-color: rgba(251, 191, 36, 0.45);
}

.toast-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toast-icon {
  font-size: 0.95rem;
}

.toast-title {
  font-size: 0.95rem;
  font-weight: 600;
  flex: 1;
}

.toast-message {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.3;
  color: rgba(241, 245, 249, 0.92);
}

.toast-close {
  appearance: none;
  border: none;
  background: transparent;
  color: rgba(241, 245, 249, 0.7);
  font-size: 1.1rem;
  cursor: pointer;
  transition: color 0.2s ease;
}

.toast-close:hover {
  color: #f1f5f9;
}
</style>
