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
              Chargement des vues Vue 3.4...
            </div>
          </template>
        </Suspense>
      </RouterView>
    </main>
  </div>
</template>

<script setup>
defineOptions({
  name: 'AppRoot'
});

const navItems = [
  { to: '/dashboard', label: 'Tableau de bord', icon: '📊' },
  { to: '/clients', label: 'Clients', icon: '👥' },
  { to: '/produits', label: 'Produits', icon: '📦' },
  { to: '/factures', label: 'Factures', icon: '🧾' }
];
</script>
