# Application Vue.js 2.6 pour WebApiApp

Interface monopage qui consomme l'API **WebApiApp** (.NET Framework) en s'appuyant sur Vue 2.6.1, Vue Router 3.0.2 et Axios 0.18.

## Nouveautes (07/02/2019)

- Passage a Vue 2.6 : nouveau moteur de slots, corrections SSR et support de `Vue.observable` utilise ici pour partager l'etat (clients/produits) entre les vues sans surcharger l'API.
- Router 3.0.2 toujours en mode hash mais avec `scrollBehavior` et classes actives harmonisees (`linkActiveClass` et `linkExactActiveClass`).
- Client Axios 0.18 configure avec normalisation des erreurs et deduplication des chargements pour eviter les appels simultanes.
- Gestion centrale des erreurs et activation de `Vue.config.devtools`/`Vue.config.errorHandler` pour faciliter le debogage tout en conservant les parcours CRUD historiques.

## Structure des sources

- `index.html` : page d'entree, dependances CDN et gabarits `<script type="text/x-template">`.
- `css/app.css` : styles complementaires a Bootstrap 3.
- `js/services.js` : client Axios partage (baseURL configurable via `__API_ROOT__`) et helpers REST CRUD.
- `js/app.js` : mixins d'erreurs, magasin reactif `Vue.observable`, composants Vue 2.6 et configuration du routeur 3.x.

## Prerequis

1. Deployer **WebApiApp** (IIS Express, IIS, self-host...) et relever l'URL de base (`http://localhost:5000/api` par defaut).
2. Autoriser les requetes XHR entre l'application Vue et l'API (meme domaine ou CORS active).
3. Fournir l'authentification attendue par les controleurs `[Authorize]` (Bearer, cookie, configuration IIS...).

## Utilisation

1. Servir ce dossier (IIS, `http-server`, `lite-server`, etc.) ou ouvrir `index.html` si le navigateur autorise les requetes cross-origin.
2. Si l'API est exposee sur un autre domaine/port, definir la constante avant `js/services.js` :

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. Naviguer dans les ecrans :
   - **Clients** : creation, mise a jour, suppression (liste partagee entre modules).
   - **Produits** : creation, mise a jour, suppression (etat mutualise).
   - **Factures** : creation, edition, suppression avec conservation des details.
   - **Details de facture** : consultation et edition des lignes avec autoremplissage du prix unitaire.

Les erreurs renvoyees par l'API (ValidationMessage, `error_description`, etc.) sont affichees dans les alertes. Le mixin `ErrorHandler` et le magasin partage servent de points d'extension pour adapter le comportement a votre environnement.
