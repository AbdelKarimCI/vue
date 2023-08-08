# Historique du depot

Ce document reprend, pour chaque commit du depot Vue, le contenu du README tel qu'il etait au moment de la revision.

## 2023-08-08 | vue-3.3

### Suite Vue 3.3 "Rurouni Kenshin"
- Reconstruction complete du front avec Vite 4.3, Vue 3.3.4, Vue Router 4.2 et Pinia 2.1 : composants SFC `script setup`, macros `defineOptions`/`defineModel`, formulaires reutilisables et layout responsive.
- API Express 4.18.2 protege par Helmet 6, meta `vueTarget` passe a 3.3.4, exposition d'un inventaire `features` et rafraichissement des dependances (nodemon 2.0.22).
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
Cette interface consomme le projet **WebApiApp** (.NET Framework) en tirant parti de l'écosystème : Vue 2.0.3, Vue Router 2.0.1 et vue-resource 1.0.3.

#### Principales évolutions
- Migration vers Vue 2 : nouvelles directives (
outer-link, :key, raccourcis @/:), routeur 2.x et instance racine 
ew Vue({ router }).
- Composants réécrits en options Vue 2 avec partage de mixins et helpers (gestion d'erreurs, formatages).
- Adaptation des appels HTTP à vue-resource 1.x (
esponse.body, configuration par défaut, surcharge API_ROOT).
- Conservation intégrale des parcours CRUD (clients, produits, factures, détails de facture) et des validations côté interface.

#### Structure
- index.html : point d'entrée, dépendances CDN et gabarits <script type="text/x-template">.
- css/app.css : styles complémentaires Bootstrap.
- js/services.js : configuration de vue-resource, construction des URL et exposition d'apiService.
- js/app.js : mixins utilitaires, composants Vue 2, définition du routeur et bootstrap.

#### Pré-requis
1. Publier ou héberger **WebApiApp** (IIS Express, IIS, self-host, etc.) et noter l'URL racine de l'API (http://localhost:xxxx/api par défaut).
2. Autoriser les requêtes XHR vers cette URL (même domaine ou CORS configuré).
3. Prévoir l'authentification requise par les contrôleurs [Authorize] (token bearer, cookie, configuration IIS...).

#### Utilisation
1. Servir les fichiers statiques (IIS, http-server, lite-server, etc.) ou ouvrir index.html si le navigateur autorise les requêtes cross-origin.
2. Si l'API est hébergée sur un autre domaine/port, définir la constante avant js/services.js :

   `html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   `

3. Naviguer dans l'interface :
   - **Clients** : création, modification, suppression.
   - **Produits** : création, modification, suppression.
   - **Factures** : création, modification (avec conservation automatique des détails), suppression.
   - **Détails de facture** : consultation et édition dynamique des lignes.

Les messages d'erreur affichent les retours de WebApiApp (validations, statuts HTTP, problèmes d'authentification). Ajustez au besoin le comportement dans js/app.js (mixin ErrorHandler) si votre API renvoie un format personnalisé.

## 2015-12-03 | vue-1.0

### Application Vue.js pour WebApiApp
Cette interface a été conçue pour consommer le projet **WebApiApp** (.NET Framework) en s'appuyant sur l'écosystème Vue : Vue 1.0, vue-router 0.7 et vue-resource 0.7.

#### Structure
- index.html : point d'entrée avec les dépendances CDN et les gabarits des vues.
- css/app.css : styles complémentaires.
- js/services.js : configuration de vue-resource et wrapper des appels HTTP.
- js/app.js : déclaration du routeur et des composants CRUD (clients, produits, factures, détails).

#### Pré-requis
1. Publier ou héberger **WebApiApp** (par exemple via IIS Express ou IIS) et noter l'URL racine de l'API (par défaut http://localhost:xxxx/api).
2. S'assurer que le navigateur autorise les requêtes XHR vers cette URL (même domaine ou CORS configuré).
3. Les contrôleurs Web API exigent une authentification [Authorize] : fournir un token ou configurer l'authentification selon votre environnement.

#### Utilisation
1. Servir les fichiers statiques (IIS, http-server, hébergement intégré, etc.) ou ouvrir index.html directement si le navigateur autorise les requêtes cross-origin.
2. Si l'API n'est pas accessible via le même domaine, ajouter avant js/services.js dans index.html :

   `html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   `

3. Naviguer dans l'interface :
   - **Clients** : création, modification, suppression.
   - **Produits** : création, modification, suppression.
   - **Factures** : création, modification (avec conservation des détails), suppression.
   - **Détails de facture** : gestion des lignes via la vue dédiée.

Les notifications d'erreur affichent les messages renvoyés par WebApiApp (validations, codes HTTP, problèmes d'authentification).
