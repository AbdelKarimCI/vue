import { createRouter, createWebHashHistory } from 'vue-router';

const Dashboard = () => import('@/views/DashboardView.vue');
const Clients = () => import('@/views/ClientsView.vue');
const Produits = () => import('@/views/ProduitsView.vue');
const Factures = () => import('@/views/FacturesView.vue');
const FactureDetails = () => import('@/views/FactureDetailsView.vue');

const APP_TITLE = 'Suite Facturation';

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior() {
    return { top: 0 };
  },
  routes: [
    { path: '/', redirect: '/dashboard' },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: Dashboard,
      meta: { title: 'Tableau de bord' }
    },
    {
      path: '/clients',
      name: 'clients',
      component: Clients,
      meta: { title: 'Clients' }
    },
    {
      path: '/produits',
      name: 'produits',
      component: Produits,
      meta: { title: 'Produits' }
    },
    {
      path: '/factures',
      name: 'factures',
      component: Factures,
      meta: { title: 'Factures' }
    },
    {
      path: '/factures/:numero',
      name: 'facture-details',
      component: FactureDetails,
      props: true,
      meta: { title: 'Details de facture' }
    },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
  ]
});

router.afterEach((to) => {
  const suffix = to.meta?.title ? ` - ${to.meta.title}` : '';
  document.title = `${APP_TITLE}${suffix}`;
});

export default router;
