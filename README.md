# Application Vue.js 2.0 pour WebApiApp

Cette interface consomme le projet **WebApiApp** (.NET Framework) en tirant parti de l'écosystème : Vue 2.0.3, Vue Router 2.0.1 et vue-resource 1.0.3.

## Principales évolutions

- Migration vers Vue 2 : nouvelles directives (`router-link`, `:key`, raccourcis `@`/`:`), routeur 2.x et instance racine `new Vue({ router })`.
- Composants réécrits en options Vue 2 avec partage de mixins et helpers (gestion d'erreurs, formatages).
- Adaptation des appels HTTP à vue-resource 1.x (`response.body`, configuration par défaut, surcharge `API_ROOT`).
- Conservation intégrale des parcours CRUD (clients, produits, factures, détails de facture) et des validations côté interface.

## Structure

- `index.html` : point d'entrée, dépendances CDN et gabarits `<script type="text/x-template">`.
- `css/app.css` : styles complémentaires Bootstrap.
- `js/services.js` : configuration de vue-resource, construction des URL et exposition d'`apiService`.
- `js/app.js` : mixins utilitaires, composants Vue 2, définition du routeur et bootstrap.

## Pré-requis

1. Publier ou héberger **WebApiApp** (IIS Express, IIS, self-host, etc.) et noter l'URL racine de l'API (`http://localhost:xxxx/api` par défaut).
2. Autoriser les requêtes XHR vers cette URL (même domaine ou CORS configuré).
3. Prévoir l'authentification requise par les contrôleurs `[Authorize]` (token bearer, cookie, configuration IIS...).

## Utilisation

1. Servir les fichiers statiques (IIS, `http-server`, `lite-server`, etc.) ou ouvrir `index.html` si votre navigateur autorise les requêtes cross-origin.
2. Si l'API est hébergée sur un autre domaine/port, définir la constante avant `js/services.js` :

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. Naviguer dans l'interface :
   - **Clients** : création, modification, suppression.
   - **Produits** : création, modification, suppression.
   - **Factures** : création, modification (avec conservation automatique des détails), suppression.
   - **Détails de facture** : consultation et édition dynamique des lignes.

Les messages d'erreur affichent les retours de WebApiApp (validations, statuts HTTP, problèmes d'authentification). Ajustez au besoin le comportement dans `js/app.js` (mixin `ErrorHandler`) si votre API renvoie un format personnalisé.
