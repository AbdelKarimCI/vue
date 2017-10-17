# Application Vue.js 2.5 pour WebApiApp

Interface monopage qui consomme l'API **WebApiApp** (.NET Framework) en s'appuyant sur les outils : Vue 2.5.3, Vue Router 3.0.1 et Axios 0.16.

## Nouveautes de la mise a jour

- Passage a Vue 2.5 (nouveau rendu plus performant, meilleure verification des erreurs et `Vue.config.errorHandler` configure par defaut).
- Migration vers Vue Router 3 (support officiel de Vue 2.5, `scrollBehavior` et gestion centralisee des classes actives).
- Remplacement de vue-resource par Axios 0.16 avec un client preconfigure (baseURL, en-tetes JSON, normalisation des erreurs reseau).
- Ajustement du routeur (lien actif, remontee automatique en haut de page) et enrichissement des composants existants sans changer les parcours CRUD.

## Structure des sources

- `index.html` : page d'entree, dependances CDN, gabarits de composants et montage.
- `css/app.css` : styles complementaires a Bootstrap 3.
- `js/services.js` : client Axios partage, construction des URLs et helpers REST.
- `js/app.js` : mixins, composants Vue 2.5, routes Vue Router 3 et bootstrap.

## Prerequis

1. Deployer **WebApiApp** (IIS Express, IIS, self-host...) et noter l'URL de base (`http://localhost:5000/api` par defaut).
2. Autoriser les requetes XHR entre l'application Vue et l'API (meme domaine ou CORS active).
3. Fournir l'authentification attendue par les controleurs `[Authorize]` (Bearer, cookie, configuration IIS...).

## Utilisation

1. Servir ce dossier (IIS, `http-server`, `lite-server`, etc.) ou ouvrir `index.html` si le navigateur autorise les requetes cross-origin.
2. En cas d'hébergement de l'API sur un autre domaine/port, definir la constante avant `js/services.js` :

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. Naviguer dans les ecrans :
   - **Clients** : creation, mise a jour, suppression.
   - **Produits** : creation, mise a jour, suppression.
   - **Factures** : creation, edition, suppression.
   - **Details de facture** : consultation et edition des lignes.

Les erreurs remontees par l'API sont affichees dans les panneaux d'alerte (messages ValidationMessage, `error_description`, etc.). Le mixin `ErrorHandler` reste centralise pour adapter ce comportement si besoin.
