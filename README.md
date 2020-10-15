# Application Vue.js 3.0 pour WebApiApp

Interface monopage s'appuyant sur Vue 3.0.0 ("One Piece"), Vue Router 4.0.0-rc.3 et Axios 0.18 pour piloter l'API **WebApiApp** (.NET Framework). Le code exploite la Composition API tout en respectant les navigateurs cibles disponibles au 15/10/2020.

## Nouveautes (15/10/2020)

- Passage a Vue 3.0 : utilisation de `createApp`, `reactive`, `ref` et d'un magasin partage leger pour les clients/produits, remplacant `Vue.observable`.
- Adoption de Vue Router 4.0.0-rc.3 : `createRouter` + `createWebHashHistory`, navigation personnalisee via slot custom pour Bootstrap et nouvelle route de repli `/:pathMatch(.*)*`.
- Composants reecrits avec la Composition API : hook `useErrors`, watchers explicites (`watch`) et rafraichissement cible des listes tout en dedupliquant les appels REST.
- Renforcement du bootstrap : `app.config.errorHandler`, activation conditionnelle des Devtools et compatibilite Axios 0.18 sans modifier les contrats backend.

## Structure des sources

- `index.html` : point d'entree, dependances CDN (Vue 3, Vue Router 4 rc, Axios) et gabarits `<script type="text/x-template">`.
- `css/app.css` : styles complementaires a Bootstrap 3.
- `js/services.js` : client Axios partage (`apiService`) avec normalisation des erreurs et configuration `API_ROOT`.
- `js/app.js` : Composition API, etat mutualise (`reactive`), hooks (`onMounted`, `watch`), router 4 et bootstrap de l'application.

## Prerequis

1. Deployer **WebApiApp** (IIS Express, IIS, self-host...) et relever l'URL de base (`http://localhost:5000/api` par defaut).
2. Autoriser les requetes XHR entre cette interface et l'API (meme domaine ou CORS active).
3. Fournir l'authentification requise par les controleurs `[Authorize]` (Bearer, cookie, configuration IIS...).

## Utilisation

1. Servir ce dossier (IIS, `http-server`, `lite-server`, etc.) ou ouvrir `index.html` si le navigateur autorise les requetes cross-origin.
2. Si l'API est exposee sur un autre domaine/port, definir `window.__API_ROOT__` avant `js/services.js` :

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. Parcours disponibles :
   - **Clients** : creation, edition, suppression (liste mutualisee et rafraichie a la demande).
   - **Produits** : gestion CRUD avec mise a jour reactive des prix dans la vue `Details de facture`.
   - **Factures** : creation, edition (conservation des details), suppression et acces direct aux lignes.
   - **Details de facture** : ajout/edition des lignes avec autoremplissage via la Composition API.

Les erreurs renvoyees par l'API (validation, authentification, reseau) sont centralisees via `useErrors` et affichees dans les alertes Bootstrap. Les appels REST restent dedupliques grace au cache partage (`pendingLoads`). Adaptez `js/app.js` ou `js/services.js` si votre backend necessite des entetes ou formats supplementaires.
