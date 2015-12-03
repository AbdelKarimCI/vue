# Application Vue.js pour WebApiApp

Cette interface a été conçue pour consommer le projet **WebApiApp** (.NET Framework) en s'appuyant sur l'écosystème Vue : Vue 1.0, vue-router 0.7 et vue-resource 0.7.

## Structure

- `index.html` : point d'entrée avec les dépendances CDN et les gabarits des vues.
- `css/app.css` : styles complémentaires.
- `js/services.js` : configuration de vue-resource et wrapper des appels HTTP.
- `js/app.js` : déclaration du routeur et des composants CRUD (clients, produits, factures, détails).

## Pré-requis

1. Publier ou héberger **WebApiApp** (par exemple via IIS Express ou IIS) et noter l'URL racine de l'API (par défaut `http://localhost:xxxx/api`).
2. S'assurer que le navigateur autorise les requêtes XHR vers cette URL (même domaine ou CORS configuré).
3. Les contrôleurs Web API exigent une authentification `[Authorize]` : fournir un token ou configurer l'authentification selon votre environnement.

## Utilisation

1. Servir les fichiers statiques (IIS, `http-server`, hébergement intégré, etc.) ou ouvrir `index.html` directement si le navigateur autorise les requêtes cross-origin.
2. Si l'API n'est pas accessible via le même domaine, ajouter avant `js/services.js` dans `index.html` :

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. Naviguer dans l'interface :
   - **Clients** : création, modification, suppression.
   - **Produits** : création, modification, suppression.
   - **Factures** : création, modification (avec conservation des détails), suppression.
   - **Détails de facture** : gestion des lignes via la vue dédiée.

Les notifications d'erreur affichent les messages renvoyés par WebApiApp (validations, codes HTTP, problèmes d'authentification).
