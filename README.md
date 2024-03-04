# Suite Facturation Vue 3.4 "Slam Dunk"

Cette edition bascule la suite complete (SPA, API, CLI, desktop) sur Vue 3.4.15 "Slam Dunk", Vite 5.1, Pinia 2.1.7, Axios 1.6.7 et Electron 28. Elle met en avant les nouveautes 2024 (multi `v-model` via `defineModel`, `useTemplateRef`, suspense route-level) tout en conservant le parcours CRUD complet : Clients, Produits, Factures, Details.

## Nouveautes
- SPA Vue 3.4 alimentee par **Vite 5** et Pinia 2.1 : formulaires revisites avec `v-model:dirty`, `defineModel` (setter/trim) et `useTemplateRef` pour gerer le focus; `RouterView` exploite `Suspense` pour afficher un fallback unifie.
- API Express 4.18.3 renvoyant une meta `vueTarget` a 3.4.15 et un inventaire mis a jour des fonctionnalites (Vue 3.4 + Vite 5 + Electron 28) afin d'alimenter SPA, CLI et desktop.
- CLI Node (chalk 5.3, node-fetch 3.3, ora 6.3, yargs 17.7) conserve le pilotage CRUD et beneficie automatiquement des nouvelles meta exposees par l'API.
- Application desktop Electron 28 charge le build Vite 5 ou un serveur de dev, expose `desktopConfig` (channel, versions runtime, racine API) et se cale sur les memes nouveautes que la SPA.
- Documentation harmonisee (README + history FR/EN/AR + portfolio) pour cette vague Vue 3.4.

## Structure
- `web/` : projet Vite 5 (Vue 3.4, Pinia 2.1, Vue Router 4.3) avec formulaires reutilisables (`BaseField`, `SelectField`) gerant `v-model` + `v-model:dirty`, vues CRUD et `Suspense` global.
- `api/` : Express 4.18.3 + Helmet 6, store en memoire et endpoints `/api/health`, `/api/meta`, `/api/clients|produits|factures|details`.
- `cli/` : binaire ESM `facturation-cli` couvrant `clients`, `produits`, `factures`, `details`, `status` (options `--api`, `--json`).
- `desktop/` : Electron 28 + preload `desktopConfig` pour partager la configuration API avec la SPA packee.
- `history.*.md` : historique FR/EN/AR synchronise avec chaque version majeure.

## Mise en route

### API Express (Node 18+)
```powershell
cd api
npm install
npm run seed   # optionnel : (re)initialise les donnees et quitte
npm run start  # http://localhost:3000/api
```
Variables : `PORT`, `HOST`, `VUE_FACTURATION_API`. Les endpoints `/api/health` et `/api/meta` exposent `vueTarget`, `features`, `totals`, `generatedAt`.

### SPA Vue 3.4 (Vite 5)
```powershell
cd web
npm install
npm run dev       # http://localhost:5173
npm run build     # production dans web/dist/
```
Configuration : `VITE_API_ROOT` (par defaut `http://localhost:3000/api`). Les vues couvrent Dashboard (meta, features, resume factures), Clients, Produits, Factures (header) et Details (lignes) avec dirty-tracking `v-model:dirty`.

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
`desktopConfig` expose `apiRoot`, `channel: "desktop"` et les versions runtime (electron/chrome/node) a la SPA.

### CLI `facturation-cli`
```powershell
cd cli
npm install
node cli.js status --api http://localhost:3000/api
node cli.js clients create --name "Acme Corp" --email facturation@acme.test
node cli.js produits list --json
node cli.js factures create --client CLI-0001 --details "[{\"reference\":\"PRD-001\",\"quantite\":2,\"prixUnitaire\":99.9}]"
```
Options globales : `--api` (URL de l'API), `--json` (reponses brutes). La commande `status` restitue `features` et `totals`.

## Domaines fonctionnels
- **Clients** : identifiant, nom, email. CRUD complet via SPA/CLI/API (validation regex email).
- **Produits** : reference, designation, prix unitaire (nombre positif). CRUD complet.
- **Factures** : numero, date d'emission (ISO), client lie, recalcul total HT cote API.
- **Details de facture** : reference produit, quantite, prix unitaire, total ligne, dirty-tracking pour le formulaire Vue 3.4.
- **Meta & monitoring** : `features`, `generatedAt`, totaux agreges, runtime Electron (via preload), uptime process.

## Points techniques Vue 3.4
- `defineModel` multi `v-model` (`modelValue` + `dirty`) avec setters pour trimmer/normaliser la saisie.
- `useTemplateRef` + `nextTick` pour gerer le focus auto lors de l'ouverture des formulaires.
- `Suspense` autour de `RouterView` pour un fallback chargeable dans la SPA (`Chargement des vues Vue 3.4...`).
- Pinia 2.1 `defineStore` (setup syntax) et reactive Map pour le cache des details.
- Vite 5 `defineConfig` (target `es2020`, sourcemaps dev/prod) et Node >= 18.13.
- Axios 1.6.7 pour les appels REST (`Accept`/`Content-Type` JSON, unwrap uniforme).

## Evolutions possibles
1. Persister le store Express (MongoDB, PostgreSQL) en conservant les contrats REST.
2. Ajouter l'authentification (JWT ou OAuth2) et propager les tokens dans la SPA et la CLI.
3. Couvrir la suite par des tests end-to-end (Playwright) ou une CI (GitHub Actions) avec `npm run build`/`npm run test` dedie.
