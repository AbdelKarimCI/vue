# Suite Facturation Vue 3.3 "Rurouni Kenshin"

Cette edition met a jour la suite complete (web, API, CLI, desktop) autour de Vue 3.3.4 "Rurouni Kenshin", de Vite 4 et de Pinia 2 pour demontrer un parcours de facturation CRUD (Clients, Produits, Factures, Details).

## Nouveautes

- Front-end reconstruit avec **Vite 4.3** et Vue 3.3 : composants SFC `script setup`, macros `defineOptions` et `defineModel`, Pinia 2.1 pour l'etat global, axios 1.4 et mise en forme responsive sans dependance lourde.
- Tableau de bord revu : visualisation du statut API, totaux CRUD, runtime Electron expose via preload et liste des fonctionnalites clefs remontees par l'API.
- API Express 4.18.2 securisee par Helmet 6, meta `vueTarget` passe en 3.3.4 et exposition d'un inventaire de fonctionnalites (`features`) consomme par la SPA, la CLI et l'application desktop.
- CLI Node 18+ (`facturation-cli`) mise a niveau (chalk 5.3, node-fetch 3.3, ora 6.3, yargs 17.7) avec restitution des fonctionnalites du front dans la commande `status`.
- Application Electron 24 charge directement le build Vite (`web/dist/index.html`), detecte un serveur Vite de dev via `VITE_DEV_SERVER_URL` et expose `desktopConfig.channel`.

## Structure

- `web/` : projet Vite (Vue 3.3, Pinia, Vue Router 4.2) contenant la SPA.
  - `src/views/` : Dashboard, Clients, Produits, Factures, Details.
  - `src/components/forms/` : champs reutilisables (`BaseField`, `SelectField`) basees sur `defineModel`.
  - `src/stores/billing.js` : magasin Pinia centralisant les appels REST et les caches.
- `api/` : Express 4.18.2 + Helmet 6, store en memoire, endpoints `/api/health`, `/api/meta` et CRUD complet.
- `cli/` : binaire ESM `facturation-cli` couvrant `clients`, `produits`, `factures`, `details`, `status`.
- `desktop/` : Electron 24 avec preload `desktopConfig` et chargement du build Vite.
- `history.*.md` : historique en francais, anglais et arabe.

## Mise en route

### API Express

```powershell
cd api
npm install
npm run seed   # optionnel : (re)initialise les donnees et quitte
npm run start  # http://localhost:3000/api
```

Variables : `PORT`, `HOST`, `VUE_FACTURATION_API`. Les endpoints `/api/health` et `/api/meta` renvoient `features`, `totals` et la cible Vue 3.3.4.

### SPA Vue 3.3 (Vite)

```powershell
cd web
npm install
npm run dev       # Vite sur http://localhost:5173
npm run build     # production dans web/dist/
```

Par defaut la SPA vise `http://localhost:3000/api`. Adapter la variable `VITE_API_ROOT` (`npm run dev -- --host ...`) ou definir `window.__API_ROOT__` dans `index.html` si besoin. Les vues :

- **Dashboard** : statut API, totaux CRUD, runtime Electron et liste `features`.
- **Clients / Produits** : formulaires liés via `defineModel`, validations locales et operations PUT/POST/Delete.
- **Factures** : creation du header, navigation vers la vue detail.
- **Detail** : gestion des lignes (produit, quantite, prix unitaire) avec recalcul total HT.

### Application desktop Electron

```powershell
cd desktop
npm install
# en dev : lancer Vite (npm run dev dans web/) puis
VITE_DEV_SERVER_URL=http://localhost:5173 npm run start

# en production :
npm --prefix ../web run build
npm run start
```

`desktopConfig` expose `apiRoot`, `channel: "desktop"` et les versions runtime a la SPA.

### CLI `facturation-cli`

```powershell
cd cli
npm install
node cli.js status --api http://localhost:3000/api
node cli.js clients create --name "Acme Corp" --email facturation@acme.test
node cli.js produits list --json
node cli.js factures create --client CLI-0001 --details "[{\"reference\":\"PRD-001\",\"quantite\":2,\"prixUnitaire\":99.9}]"
```

Options globales : `--api` (URL de l'API), `--json` (reponses brutes). La commande `status` affiche les `features` exposes par l'API.

## Domaines fonctionnels

- **Clients** : identifiant, nom, email (validation regex). CRUD complet API/SPA/CLI.
- **Produits** : reference, designation, prix unitaire (nombre positif). CRUD complet.
- **Factures** : numero, date ISO, client lie, total HT recalcule cote API.
- **Details de facture** : reference produit, quantite, prix unitaire, total de ligne automatique.
- **Meta et monitoring** : `features`, `generatedAt`, totaux agrèges et uptime process.

## Points techniques Vue 3.3

- Utilisation de `defineOptions` pour nommer les composants et controler `inheritAttrs`.
- Champs reutilisables basés sur `defineModel` (nouveaute 3.3) et `useId`.
- Pinia 2.1 (`defineStore`) pour centraliser les appels axios et partager les caches CRUD.
- Routage via Vue Router 4.2 (`createWebHashHistory`) compatible Electron.
- Vite 4 pour le bundling, assets modernes (target `es2019`) et HMR.

## Evolutions possibles

- Remplacer le store memoire par une base persistee (MongoDB, PostgreSQL) en conservant les contrats REST.
- Ajouter l'authentification (JWT, OAuth2) en interceptant axios (`api.js`) et en enrichissant la CLI.
- Alimenter le dashboard avec des KPIs supplementaires (CA mensuel, delais de paiement).
- Industrialiser via tests end-to-end (Playwright) ou integration continue (GitHub Actions) en exploitant les scripts Vite et les commandes CLI.
