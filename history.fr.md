# Historique du depot

Ce document reprend, pour chaque commit du depot Vue, le contenu du README tel qu'il etait au moment de la revision.

## 2024-09-12 | vue-3.5

### Suite Vue 3.5 "Tengen Toppa Gurren Lagann"
- Mise à niveau complète vers Vue 3.5.22, Vite 5.4, Pinia 3.0, Vue Router 4.6, Axios 1.13.1, Express 5.1, Helmet 8.1 et Electron 30.3 (SPA, API, CLI, desktop).
- SPA : composants `BaseField`/`SelectField` convertis au reactive props destructuring, `useId()` pour les champs accessibles, toasts globaux via `<Teleport defer>` et watchers `onWatcherCleanup()` couplés à `AbortController`.
- API Express 5.1 expose désormais `vueTarget` 3.5.22 et un inventaire `features` centré sur les nouveautés Vue 3.5.
- CLI Node (chalk 5.6, ora 8.1, node-fetch 3.3, yargs 17.7) ajoute la commande `meta` afin d'afficher les métadonnées et reste alignée sur le CRUD.
- Application desktop Electron 30.3 relaie les métadonnées (preload `desktopConfig`) et la documentation (README, history FR/EN/AR, portfolio) est synchronisée sur la vague 3.5.

## 2024-03-04 | vue-3.4

### Suite Vue 3.4 "Slam Dunk"
- Migration complete vers Vue 3.4.15, Vite 5.1, Pinia 2.1.7, Axios 1.6.7 et Electron 28 pour la suite (SPA, API, CLI, desktop).
- SPA Vite : formulaires `BaseField`/`SelectField` avec `v-model` et `v-model:dirty`, `defineModel` (setter trim) et `useTemplateRef` pour le focus; `RouterView` encapsule `Suspense`.
- API Express 4.18.3 expose une meta `vueTarget` 3.4.15 et un inventaire `features` mis a jour (Vue 3.4 + Vite 5 + Electron 28).
- CLI Node et application desktop reutilisent ces nouveautes (meta partagee via preload `desktopConfig`, commandes CRUD invariantes).
- Documentation (README, history FR/EN/AR, portfolio) alignee sur la vague Vue 3.4.

## 2023-08-08 | vue-3.3

### Suite Vue 3.3 "Rurouni Kenshin"
- Reconstruction complete du front avec Vite 4.3, Vue 3.3.4, Vue Router 4.2 et Pinia 2.1 : composants SFC `script setup`, macros `defineOptions`/`defineModel`, formulaires reutilisables et layout responsive.
- API Express 4.18.2 protegee par Helmet 6, meta `vueTarget` en 3.3.4, exposition d'un inventaire `features` et rafraichissement des dependances (nodemon 2.0.22).
- CLI ESM (`chalk` 5.3, `node-fetch` 3.3, `ora` 6.3, `yargs` 17.7) affichant les `features` dans la commande `status` et conservant le pilotage CRUD complet.
- Application Electron 24 chargeant le build Vite (`web/dist`) ou un serveur Vite de developpement, `desktopConfig` enrichi (channel, versions runtime).
- Documentation README pour decrire les nouveautes et les cas d'usage Vue 3.3.

## 2022-08-12 | vue-2.7

### Suite Vue 2.7 "Naruto"
- Migration vers Vue 2.7.14 et Vue Router 3.5.4 : compatibilite Composition API, navigation Bootstrap simplifiee, fallback `effectScope` et redirections `/dashboard`.
- Ajout d'un tableau de bord SPA (route `/dashboard`) adosse aux endpoints `/api/health` et `/api/meta` pour suivre uptime, versions et totaux CRUD.
- API Express 4.18.1 avec nouveaux endpoints meta, dependances mises a jour (`nodemon` 2.0.19) et calcul des statistiques a partir du store en memoire.
- CLI Node modernisee (`chalk` 5, `node-fetch` 3, `ora` 6, `yargs` 17.5) proposant `--json` et la commande `status` pour sonder l'API.
- Application Electron basculee sur Electron 19 (contextIsolation active, menu masque) et scripts CDN passes a Axios 0.27.2.

## 2021-08-14 | vue-3.2

### Suite Vue 3.2 "Quintessential Quintuplets"
- Migration vers Vue 3.2.0 et Vue Router 4.0.11 (effectScope pour l'etat partage, `shallowReactive` pour les chargements, `<Suspense>` sur le router-view, `app.config.unwrapInjectedRef`).
- Ajout d'une API REST Express 4.17 (`api/server.js`) couvrant Clients/Produits/Factures/Details avec recalcul automatique des totaux et jeu de donnees seed.
- Nouveaux clients : application Electron 13.2 reutilisant la SPA et CLI Node (`yargs`, `node-fetch`, `chalk`, `ora`) pour piloter le CRUD complet.
- `js/services.js` detecte l'API injectee (desktop/CLI) tout en conservant Axios 0.18 pour la compatibilite existante.

## 2020-10-15 | vue-3.0

### Application Vue.js 3.0 pour WebApiApp
- Migration vers Vue 3.0.0 ("One Piece") et Vue Router 4.0.0-rc.3 (Composition API, createRouter/createWebHashHistory, slot custom pour la navigation Bootstrap).
- Reecriture des composants avec la Composition API (`useErrors`, `reactive`, `ref`, `watch`) tout en conservant la mutualisation des chargements via `pendingLoads`.
- Bootstrap modernise (`createApp`, `app.config.errorHandler`, Devtools conditionnels) sans modifier Axios 0.18 ni les contrats REST.
- Documentation (README, portfolio) mise a jour pour presenter la pile 2020 et les consignes d'integration.

## 2019-02-07 | vue-2.6

### Application Vue.js 2.6 pour WebApiApp
- Migration vers Vue 2.6.1 et Vue Router 3.0.2 (nouveau moteur de slots, classes actives harmonisees, `scrollBehavior` par defaut).
- Adoption d'Axios 0.18 avec normalisation des erreurs et deduplication des chargements REST (`Vue.observable` partage).
- Introduction d'un magasin reactif mutualise pour les listes Clients/Produits et ajustement des composants CRUD.
- Documentation (README, portfolio) mise a jour pour decrire la pile 2019 et les nouvelles pratiques.

## 2017-10-17 | vue-2.5

### Application Vue.js 2.5 pour WebApiApp
- Passage a Vue 2.5.3 et Vue Router 3.0.1 (compatibilite officielle avec Vue 2.5, scrollBehavior par defaut, classes actives harmonisees).
- Remplacement de vue-resource par Axios 0.16 avec client preconfigure (baseURL, entetes JSON, normalisation des erreurs reseau).
- Activation de Vue.config.errorHandler et reduction du productionTip pour un debugging centralise.
- Router mis a jour avec retour en haut de page et conservation des parcours CRUD identiques.
- README et portfolio alignes sur cette evolution.

## 2016-11-15 | vue-2.0

### Application Vue.js 2.0 pour WebApiApp
Cette interface consomme le projet **WebApiApp** (.NET Framework) en tirant parti de l'ecosysteme : Vue 2.0.3, Vue Router 2.0.1 et vue-resource 1.0.3.

#### Principales evolutions
- Migration vers Vue 2 : nouvelles directives (v-on shorthand, :key, etc.), routeur 2.x et instance racine `new Vue({ router })`.
- Composants re-ecrits en options Vue 2 avec partage de mixins et helpers (gestion d'erreurs, formatages).
- Adaptation des appels HTTP a vue-resource 1.x (`response.body`, configuration par defaut, surcharge `API_ROOT`).
- Conservation integrale des parcours CRUD (clients, produits, factures, details de facture) et des validations cote interface.

#### Structure
- `index.html` : point d'entree, dependances CDN et gabarits `<script type="text/x-template">`.
- `css/app.css` : styles complementaires Bootstrap.
- `js/services.js` : configuration de vue-resource, construction des URL et exposition d'`apiService`.
- `js/app.js` : mixins utilitaires, composants Vue 2, definition du routeur et bootstrap.

#### Pre-requis
1. Publier ou heberger **WebApiApp** (IIS Express, IIS, self-host, etc.) et noter l'URL racine de l'API (http://localhost:xxxx/api par defaut).
2. Autoriser les requetes XHR vers cette URL (meme domaine ou CORS configure).
3. Prevoir l'authentification requise par les controleurs `[Authorize]` (token bearer, cookie, configuration IIS...).

#### Utilisation
1. Servir les fichiers statiques (IIS, http-server, lite-server, etc.) ou ouvrir `index.html` si le navigateur autorise les requetes cross-origin.
2. Si l'API est hebergee sur un autre domaine/port, definir la constante avant `js/services.js` :

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. Naviguer dans l'interface :
   - **Clients** : creation, modification, suppression.
   - **Produits** : creation, modification, suppression.
   - **Factures** : creation, modification (avec conservation automatique des details), suppression.
   - **Details de facture** : consultation et edition dynamique des lignes.

Les messages d'erreur affichent les retours de WebApiApp (validations, statuts HTTP, problemes d'authentification). Ajustez au besoin le comportement dans `js/app.js` (mixin `ErrorHandler`) si votre API renvoie un format personnalise.

## 2015-12-03 | vue-1.0

### Application Vue.js pour WebApiApp
Cette interface a ete concue pour consommer le projet **WebApiApp** (.NET Framework) en s'appuyant sur l'ecosysteme Vue : Vue 1.0, vue-router 0.7 et vue-resource 0.7.

#### Structure
- `index.html` : point d'entree avec les dependances CDN et les gabarits des vues.
- `css/app.css` : styles complementaires.
- `js/services.js` : configuration de vue-resource et wrapper des appels HTTP.
- `js/app.js` : declaration du routeur et des composants CRUD (clients, produits, factures, details).

#### Pre-requis
1. Publier ou heberger **WebApiApp** (par exemple via IIS Express ou IIS) et noter l'URL racine de l'API (par defaut http://localhost:xxxx/api).
2. S'assurer que le navigateur autorise les requetes XHR vers cette URL (meme domaine ou CORS configure).
3. Les controleurs Web API exigent une authentification `[Authorize]` : fournir un token ou configurer l'authentification selon votre environnement.

#### Utilisation
1. Servir les fichiers statiques (IIS, http-server, hebergement integre, etc.) ou ouvrir `index.html` directement si le navigateur autorise les requetes cross-origin.
2. Si l'API n'est pas accessible via le meme domaine, ajouter avant `js/services.js` dans `index.html` :

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. Naviguer dans l'interface :
   - **Clients** : creation, modification, suppression.
   - **Produits** : creation, modification, suppression.
   - **Factures** : creation, modification (avec conservation des details), suppression.
   - **Details de facture** : gestion des lignes via la vue dediee.

Les notifications d'erreur affichent les messages renvoyes par WebApiApp (validations, codes HTTP, problemes d'authentification).
