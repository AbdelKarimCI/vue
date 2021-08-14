# Suite Facturation Vue 3.2

Cette suite démontre l’écosystème Vue au 14/08/2021 (Vue 3.2.0 “Quintessential Quintuplets”, Vue Router 4.0.11, Axios 0.18) autour d’un scénario de facturation (CRUD Client, Produit, Facture, DetailFacture) consommant une API Node/Express, un poste desktop Electron et une CLI Node. Tout le code reste dans la sphère JavaScript/Vue du dépôt d’origine.

## Nouveautés (14/08/2021)

- Migration vers Vue 3.2.0 : `effectScope` pour encapsuler l’état partagé, `shallowReactive` pour les promesses en vol, activation de `app.config.unwrapInjectedRef` et rendu gracieux via `<Suspense>` autour du `router-view`.
- Passage à Vue Router 4.0.11 (release disponible été 2021) pour bénéficier des correctifs hash history et du comportement de navigation stable dans Electron.
- Ajout d’une API REST autonome (`api/`) basée sur Express 4.17 + CORS + morgan + UUID, couvrant l’intégralité du CRUD Clients/Produits/Factures/Détails avec recalcul automatique des totaux.
- Application desktop (`desktop/`) construite avec Electron 13.2 chargeant directement le front Vue et injectant `__API_ROOT__` pour dialoguer avec l’API locale.
- Interface console (`cli/`) via Node 14+, `yargs`, `chalk`, `ora` pour piloter l’API (listes, créations, mises à jour et suppressions) depuis un terminal.

## Structure des sources

- `index.html` : shell Bootstrap + gabarits `<script type="text/x-template">`, wrapping `router-view` dans `<Suspense>` pour un fallback natif.
- `css/app.css` : feuilles de style additionnelles (compatibles Bootstrap 3).
- `js/services.js` : client Axios mutualisé (`apiService`) détectant automatiquement `window.desktopConfig.apiRoot` ou `window.__API_ROOT__`.
- `js/app.js` : Composition API, état partagé sous `effectScope`, watchers ciblés, router 4 et bootstrap Vue 3.2.
- `api/` : serveur Express (fichiers `package.json`, `server.js`) avec seed en mémoire et endpoints REST complets (`/api/clients`, `/api/produits`, `/api/factures`, `/api/factures/:numero/details`). 
- `desktop/` : application Electron (fichiers `package.json`, `main.js`, `preload.js`) réutilisant le front web pour un usage offline/desktop.
- `cli/` : binaire `facturation-cli` (`cli.js`) offrant des commandes `clients`, `produits`, `factures`, `details`.

## Mise en route rapide

1. **API**  
   ```powershell
   cd api
   npm install
   npm run start
   ```
   L’API écoute par défaut `http://localhost:3000/api` et charge un jeu de données (clients, produits, facture démo). Variables disponibles : `PORT`, `HOST`, `VUE_FACTURATION_API`.

2. **SPA web**  
   - Servir la racine (`c:\GitHub\vue`) via n’importe quel serveur statique (IIS Express, `npx http-server .`, etc.).  
   - Optionnel : définir `window.__API_ROOT__ = 'http://localhost:3000/api';` avant `js/services.js` si le domaine diffère.

3. **Application desktop**  
   ```powershell
   cd desktop
   npm install
   npm run start
   ```
   Electron ouvre la SPA en chargeant automatiquement `http://localhost:3000/api` (surcharge possible via `VUE_FACTURATION_API`).

4. **CLI**  
   ```powershell
   cd cli
   npm install
   node cli.js clients list
   node cli.js clients create --id CLI-0004 --name "Entreprise Demo" --email demo@client.test
   node cli.js factures create --numero FAC-2021-0002 --client CLI-0001 --details "[{\"reference\":\"PRD-001\",\"quantite\":5,\"prixUnitaire\":99.99}]"
   ```
   Ajoutez `--api http://localhost:3000/api` pour contacter un autre service. Une installation globale (`npm link`) expose la commande `facturation-cli`.

## Domaines couverts

- **Clients** : identifiant, nom, email. CRUD complet via SPA, API, CLI.
- **Produits** : référence, désignation, prix unitaire. CRUD complet sur tous les canaux.
- **Factures** : numéro, date d’émission ISO, client lié, total HT recalculé automatiquement, navigation détail → liste.
- **Détails de facture** : liaison produit, quantité, prix unitaire, total de ligne calculé côté API et reflété en temps réel dans le front/CLI.

## Notes techniques

- L’état partagé (clients/produits) est encapsulé dans un `effectScope` Vue 3.2 afin d’isoler les effets réactifs et faciliter d’éventuels hot-reloads.
- Les chargements en vol utilisent `shallowReactive` pour éviter les réassignations coûteuses et tirer parti des optimisations 3.2.
- `Suspense` affiche un fallback "Chargement..." pendant la résolution des vues asynchrones (premiers fetchs).
- L’application Electron partage le même code que la SPA : aucune divergence fonctionnelle, mais un paramètre d’API injecté côté preload.
- La CLI s’appuie sur `yargs` 17 (sortie avant 14/08/2021) et `node-fetch` 2.6 pour garder la compatibilité Node LTS.

## Tests & évolutions

- Exécuter `npm run dev` dans `api/` pour un rechargement automatique (Nodemon).
- Les commandes CLI acceptent `--api` pour pointer vers un autre back-end et peuvent être chaînées avec `jq` pour un traitement JSON.
- Pour packager l’application desktop, utilisez `electron-builder` ≥ 22.11 (été 2021).

N’hésitez pas à adapter l’API ou les frontaux (web/desktop/CLI) pour cibler votre environnement (authentification, persistance, localisation étendue, etc.).
