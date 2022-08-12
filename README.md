# Suite Facturation Vue 2.7

Cette suite demonstre l'ecosysteme Vue (Vue 2.7.14 "Naruto", Vue Router 3.5.4, Axios 0.27.2) sur un scenario de facturation CRUD (Client, Produit, Facture, DetailFacture) expose via une API Node/Express, une CLI Node, une application Electron et la SPA web. Tous les modules restent dans la sphere JavaScript/Vue du depot.

## Nouveautes

- Migration vers Vue 2.7.14 "Naruto" et Vue Router 3.5.4 tout en conservant la Composition API : compatibilite automatique avec `useRoute`/`useRouter`, fallback `effectScope`, detection du runtime desktop et redirection `/dashboard`.
- Nouveau tableau de bord (route `/dashboard`) exploitant les endpoints `/api/health` et `/api/meta` pour afficher l'etat de l'API, les totaux CRUD et les versions Electron/Chromium lorsqu'elles sont exposees par le preload.
- API Node mise a jour en Express 4.18.1 + axios 0.27 cote front : contrat `/health` enrichi, nouvel endpoint `/meta`, recalcul des totaux, dependances rafraichies (`nodemon` 2.0.19).
- CLI Node modernisee (`chalk` 5, `node-fetch` 3, `ora` 6, `yargs` 17.5) avec une option globale `--json` et la commande `status` pour sonder l'API.
- Application Electron basculee sur Electron 19 (contextIsolation active, menu masque, `setWindowOpenHandler`) et expose des meta donnees de runtime via `desktopConfig`.
- Scripts CDN passes a Vue 2.7, Vue Router 3.5, Axios 0.27; services partages exposes `getHealth`/`getMeta` pour reemploi (SPA/desktop/CLI).

## Structure des sources

- `index.html` : shell Bootstrap avec navigation hash, gabarits `<script type="text/x-template">` pour `dashboard`, `clients`, `produits`, `factures`, `facture-details`.
- `css/app.css` : surcouches Bootstrap 3.
- `js/services.js` : client Axios 0.27.2 (`apiService`) comprenant les appels `getHealth`/`getMeta` et detectant `desktopConfig`.
- `js/app.js` : composants Composition API (Vue 2.7 compat) avec etat partage `effectScope`, fallback router 3, helpers de formatage et tableau de bord reactif.
- `api/` : Express 4.18.1 (CORS, morgan) + endpoints CRUD + `/health` + `/meta`, seed en memoire et scripts `npm run dev`/`npm run seed`.
- `desktop/` : Electron 19 (`main.js`, `preload.js`) affichant la SPA et injectant `desktopConfig`.
- `cli/` : binaire `facturation-cli` ESM (commands `clients`, `produits`, `factures`, `details`, `status`, option `--json`).

## Mise en route rapide

### API

```powershell
cd api
npm install
npm run start        # lance Express sur http://localhost:3000/api
npm run seed         # recharge le jeu de donnees sans demarrer le serveur
```

Variables: `PORT`, `HOST`, `VUE_FACTURATION_API`. L'endpoint `/api/health` expose l'etat + meta, `/api/meta` retourne uniquement les statistiques.

### SPA web

- Servir la racine (`c:\GitHub\vue`) via un serveur statique (IIS Express, `npx http-server .`, etc.).
- Adapter `window.__API_ROOT__` avant `js/services.js` si l'API n'est pas servie sur `http://localhost:3000/api`.
- La route par defaut `/dashboard` affiche l'etat de l'API; les sections `Clients`, `Produits`, `Factures` conservent le CRUD historique.

### Application desktop

```powershell
cd desktop
npm install
npm run start        # electron 19 avec contextIsolation
```

Le preload expose `window.desktopConfig` (API root, versions Electron/Chromium/Node) et alimente la SPA.

### CLI

```powershell
cd cli
npm install
node cli.js status           # verifie l'etat (`--json` pour du brut)
node cli.js clients list
node cli.js factures create --numero FAC-2022-0001 --client CLI-0001 --date 2022-08-12 --details "[{\"reference\":\"PRD-001\",\"quantite\":2,\"prixUnitaire\":99.9}]"
node cli.js details add --numero FAC-2022-0001 --reference PRD-002 --quantite 1 --prix 49.9
```

Ajouter `--api http://localhost:3001/api` pour cibler une autre instance. `npm link` expose le binaire global `facturation-cli`.

## Domaines couverts

- **Clients** : identifiant, nom, email; CRUD complet via SPA, CLI, API.
- **Produits** : reference, designation, prix unitaire (EUR), CRUD complet.
- **Factures** : numero, date ISO, client, total HT recalcule, tableau de bord listant les totaux.
- **Details de facture** : lien produit, quantite, prix unitaire, total de ligne; operations CRUD et recalcul cote API.
- **Metriques** : endpoints `/health` et `/meta`, dashboard SPA et CLI `status`.

## Notes techniques

- Compat couche Vue 2.7: fallback `effectScope`, `shallowReactive`, `useRoute`/`useRouter` lorsque Vue Router 3 ne fournit pas les composables; branchement automatique `createApp` ou `new Vue` selon la build chargee.
- `DashboardView` partage la logique avec desktop/CLI via `apiService.getHealth`; formatages (`formatDuration`, `formatCurrency`) restent mutualises.
- Les routes utilisent le hash history; `/` redirige vers `/dashboard`.
- Electron active `contextIsolation`, masque la barre de menu et bloque `window.open`; `desktopConfig` expose des donnees figes (`Object.freeze`).
- La CLI exploite `--json` pour faciliter les pipes (`facturation-cli clients list --json | jq ...`) et signale les meta donnees `/health`.

## Tests & evolutions

- `npm run dev` dans `api/` lance nodemon.
- La CLI peut pivoter vers toute instance via `--api` et s'enchaine facilement dans des scripts shell.
- Pour remplacer la persistance en memoire, substituer les stores dans `api/server.js` par une base (MongoDB, SQL) tout en conservant les contrats REST.
- Le tableau de bord peut accueillir d'autres indicateurs (totaux par mois, encours) en etendant `/api/meta`.
