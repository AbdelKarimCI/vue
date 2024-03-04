<template>
  <div class="panel-grid">
    <PageHeader
      title="Tableau de bord"
      subtitle="Suivi en direct de l'API Express, des jeux de donnees et de la cible Vue 3.4."
    >
      <button class="btn btn-secondary" :disabled="loadingAny" @click="refresh">
        Rafraichir
      </button>
    </PageHeader>

    <AppCard title="Sante de l'API" subtitle="Endpoint /api/health consolide">
      <div v-if="errors.length" class="alert">
        <ul>
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>

      <div class="grid grid-2">
        <div class="stack">
          <span class="status-chip" :class="statusClass">
            <span>{{ statusLabel }}</span>
          </span>
          <p class="muted">
            Uptime : <span class="highlight">{{ uptimeLabel }}</span>
          </p>
          <p v-if="health?.meta?.name" class="muted">
            API : <strong>{{ apiLabel }}</strong>
          </p>
          <p v-if="lastRefreshLabel" class="muted">
            Dernier refresh : {{ lastRefreshLabel }}
          </p>
        </div>

        <div class="panel stack">
          <p class="section-title">Cible front</p>
          <div class="list-dense">
            <span class="chip chip-info">Vue cible : {{ meta?.vueTarget || '-' }}</span>
            <span v-if="health?.runtime" class="chip chip-neutral">
              Electron {{ health.runtime.electron }} - Chromium {{ health.runtime.chrome }} - Node {{ health.runtime.node }}
            </span>
            <span class="chip chip-success">Version API : {{ meta?.version || '1.0.0' }}</span>
          </div>
        </div>
        <div v-if="features.length" class="panel stack">
          <p class="section-title">Fonctionnalites clefs</p>
          <ul class="list-dense text-small">
            <li v-for="feature in features" :key="feature">- {{ feature }}</li>
          </ul>
        </div>
      </div>
    </AppCard>

    <AppCard title="Statistiques" subtitle="Synchronisees depuis /api/meta">
      <div class="metrics-grid">
        <article class="metric-card">
          <span class="metric-label">Clients</span>
          <span class="metric-value">{{ totals.clients ?? 0 }}</span>
        </article>
        <article class="metric-card">
          <span class="metric-label">Produits</span>
          <span class="metric-value">{{ totals.produits ?? 0 }}</span>
        </article>
        <article class="metric-card">
          <span class="metric-label">Factures</span>
          <span class="metric-value">{{ totals.factures ?? 0 }}</span>
        </article>
        <article class="metric-card">
          <span class="metric-label">Details</span>
          <span class="metric-value">{{ totals.details ?? 0 }}</span>
        </article>
      </div>
    </AppCard>

    <AppCard title="Dernieres factures" subtitle="Apercu rapide des montants HT">
      <div v-if="factures.length === 0" class="empty-state">
        Aucune facture disponible. Creez votre premiere facture dans l'onglet dedie.
      </div>
      <div v-else class="timeline">
        <article v-for="facture in recentFactures" :key="facture.Numero" class="timeline-item">
          <header class="flex flex-between">
            <p class="timeline-title">{{ facture.Numero }}</p>
            <span class="badge">Client : {{ facture.Client?.Identifiant ?? '-' }}</span>
          </header>
          <p class="timeline-meta">
            Emise le {{ formatDate(facture.DateEmission) }} - Total HT {{ formatCurrency(facture.TotalHT) }}
          </p>
          <RouterLink class="btn btn-secondary" :to="{ name: 'facture-details', params: { numero: facture.Numero } }">
            Voir les details
          </RouterLink>
        </article>
      </div>
    </AppCard>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import PageHeader from '@/components/ui/PageHeader.vue';
import AppCard from '@/components/ui/AppCard.vue';
import { useBillingStore } from '@/stores/billing';
import { formatCurrency, formatDate, formatDuration } from '@/services/api';

defineOptions({
  name: 'DashboardView'
});

const store = useBillingStore();
const { health, meta, factures, loading: loadingState, lastMetaFetch } = storeToRefs(store);
const errors = ref([]);

const statusLabel = computed(() => {
  if (!health.value) {
    return 'Statut inconnu';
  }
  if (health.value.status === 'ok') {
    return 'API operationnelle';
  }
  return `API ${health.value.status}`;
});

const statusClass = computed(() => {
  if (!health.value) return 'warn';
  return health.value.status === 'ok' ? 'ok' : 'warn';
});

const uptimeLabel = computed(() => formatDuration(health.value?.uptime ?? 0));
const totals = computed(() => meta.value?.totals ?? {});
const features = computed(() => meta.value?.features ?? []);
const apiLabel = computed(() => {
  if (!health.value?.meta) return '-';
  return `${health.value.meta.name} v${health.value.meta.version}`;
});

const lastRefreshLabel = computed(() => {
  if (!lastMetaFetch.value) {
    return '';
  }
  return formatDate(lastMetaFetch.value);
});

const recentFactures = computed(() =>
  [...factures.value].sort((a, b) => (a.DateEmission < b.DateEmission ? 1 : -1)).slice(0, 4)
);

const loadingAny = computed(() => Object.values(loadingState.value || {}).some(Boolean));

async function refresh() {
  try {
    errors.value = [];
    await Promise.all([store.refreshHealth(), store.fetchFactures(true)]);
  } catch (error) {
    errors.value.push(error.message || String(error));
  }
}

onMounted(async () => {
  if (!health.value) {
    await refresh();
  }
  if (!meta.value) {
    await store.refreshMeta().catch((error) => {
      errors.value.push(error.message || String(error));
    });
  }
  if (!factures.value.length) {
    await store.fetchFactures().catch((error) => {
      errors.value.push(error.message || String(error));
    });
  }
});
</script>
