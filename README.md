# Suite Facturation Vue 3.5 "Tengen Toppa Gurren Lagann"

Cette édition aligne l'ensemble de la suite facturation (SPA, API, CLI, desktop) sur Vue 3.5.22 "Tengen Toppa Gurren Lagann", Vite 5.4, Pinia 3.0, Vue Router 4.6, Axios 1.13, Express 5.1 et Electron 30.3. Elle met en lumière les nouveautés 2024 (reactive props destructure, `useId()`, `useTemplateRef()`, `Teleport defer`, `onWatcherCleanup()`) tout en conservant le parcours CRUD complet : Clients, Produits, Factures, Détails de facture.

## Nouveautés
- SPA Vue 3.5 propulsée par **Vite 5.4** et Pinia 3 : composants `BaseField` et `SelectField` convertis au reactive props destructuring, `defineModel` bi-directionnel avec trim conditionnel, `useId()` pour des champs accessibles et watchers `onWatcherCleanup()` associés à `AbortController` afin d'annuler proprement le chargement des détails.
- Interface globale `App.vue` dotée d'un système de toasts piloté par `<Teleport defer>` (nouveauté Vue 3.5) pour exposer les métadonnées du backend sans bloquer l'hydratation.
- API Express 5.1 + Helmet 8.1 : `vueTarget` fixé à 3.5.22, inventaire `features` mis à jour (props destructurées, Teleport defer, Pinia 3, Electron 30) et endpoints REST inchangés.
- CLI Node (chalk 5.6, ora 8.1, node-fetch 3.3, yargs 17.7) enrichie d'une commande `meta` affichant la cible Vue, les fonctionnalités et les totaux exposés par l'API.
- Application desktop Electron 30.3 : charge le build Vite 5.4 (ou un serveur de dev), expose `desktopConfig` et reste synchronisée avec les métadonnées Vue 3.5.
- Documentation harmonisée (README, history FR/EN/AR, portfolio) pour la vague Vue 3.5.

## Structure
- `web/` : projet Vite 5.4 (Vue 3.5, Pinia 3.0, Vue Router 4.6) avec composants réutilisables (`BaseField`, `SelectField`), toasts globaux `<Teleport defer>`, caches Pinia (`Map` réactive) et watchers `onWatcherCleanup()`.
- `api/` : Express 5.1, Helmet 8.1, CORS, endpoints `/api/health`, `/api/meta`, `/api/clients|produits|factures|details`, store en mémoire et métadonnées exposant Vue 3.5.
- `cli/` : binaire ESM `facturation-cli` couvrant `clients`, `produits`, `factures`, `details`, `status`, `meta` (options globales `--api`, `--json`).
- `desktop/` : Electron 30.3 + preload `desktopConfig` pour partager l'URL API et les versions runtime avec la SPA packagée.
- `history.*.md` : historique multilingue synchronisé avec chaque version majeure de la suite.

## Mise en route

### API Express (Node 18+)
```powershell
cd api
npm install
npm run seed   # optionnel : (re)initialise la base en mémoire puis quitte
npm run start  # http://localhost:3000/api
```
Variables : `PORT`, `HOST`, `VUE_FACTURATION_API`. Les endpoints `/api/health` et `/api/meta` exposent `vueTarget`, `features`, `totals`, `generatedAt`.

### SPA Vue 3.5 (Vite 5.4)
```powershell
cd web
npm install
npm run dev       # http://localhost:5173
npm run build     # production dans web/dist/
```
Configuration : `VITE_API_ROOT` (par défaut `http://localhost:3000/api`). Les vues couvrent Dashboard (meta, features, factures récentes avec watchers `onWatcherCleanup`), Clients, Produits, Factures (en-tête) et Détails (lignes) avec dirty-tracking `v-model:dirty`.

### Application desktop Electron
```powershell
cd desktop
npm install
# dev : lancer Vite (npm run dev dans web/) puis
VITE_DEV_SERVER_URL=http://localhost:5173 npm run start

# production :
npm --prefix ../web run build
npm run start
```
`desktopConfig` expose `apiRoot`, `channel: "desktop"` et les versions runtime (electron/chrome/node) à la SPA.

### CLI `facturation-cli`
```powershell
cd cli
npm install
node cli.js status --api http://localhost:3000/api
node cli.js meta --api http://localhost:3000/api
node cli.js clients create --name "Acme Corp" --email facturation@acme.test
node cli.js produits list --json
node cli.js factures create --client CLI-0001 --details "[{\"reference\":\"PRD-001\",\"quantite\":2,\"prixUnitaire\":99.9}]"
```
Options globales : `--api` (URL de l'API), `--json` (réponses brutes). La commande `meta` restitue `vueTarget`, `features`, `totals`, `generatedAt`.

## Domaines fonctionnels
- **Clients** : identifiant, nom, email. CRUD complet via SPA/CLI/API (validation regex email, focus auto grâce à `useTemplateRef` + `nextTick` + `onWatcherCleanup`).
- **Produits** : référence, désignation, prix unitaire (nombre positif). CRUD complet avec dirty-tracking.
- **Factures** : numéro, date d'émission ISO, client lié, recalcul total HT côté API, formulaire SPA utilisant `defineModel` et `useTemplateRef`.
- **Détails de facture** : référence produit, quantité, prix unitaire, total ligne. Chargement avec annulation (`AbortController`) via `onWatcherCleanup`, pré-remplissage des prix et dirty-tracking.
- **Meta & monitoring** : `features`, `generatedAt`, totaux agrégés, runtime Electron (via preload), uptime process, toasts globaux côté SPA.

## Points techniques Vue 3.5
- Reactive props destructure (Vue 3.5) sur `BaseField`, `SelectField`, `AppCard`, `PageHeader`.
- `defineModel` multi `v-model` (`modelValue` + `dirty`) avec setters pour normaliser la saisie.
- `useId()` pour générer des identifiants cohérents côté SPA/SSR et `useTemplateRef()` pour piloter le focus.
- `Teleport defer` pour des toasts globaux sans blocage d'hydratation et `Suspense` sur `RouterView` pour un fallback unifié.
- `onWatcherCleanup()` couplé à `AbortController` pour annuler les chargements (détails de facture) et éviter les courses asynchrones.
- Pinia 3 (`defineStore` en mode setup) + caches `Map` réactifs pour les détails.
- Vite 5.4 `defineConfig` (target `es2020`, sourcemaps dev/prod) et Node >= 18.18.
- Axios 1.13.1 pour les appels REST (`Accept`/`Content-Type` JSON, unwrap uniforme, support `signal`).

## Évolutions possibles
1. Persister le store Express (MongoDB, PostgreSQL) tout en conservant les contrats REST.
2. Ajouter l'authentification (JWT ou OAuth2) et propager les tokens dans la SPA, la CLI et l'application desktop.
3. Couvrir la suite par des tests end-to-end (Playwright) ou une CI (GitHub Actions) exécutant `npm run build` / `npm run test`.
