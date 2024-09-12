# Repository History

This document preserves the README content that accompanied each commit in the `vue` repository.

## 2024-09-12 | vue-3.5

### Vue 3.5 "Tengen Toppa Gurren Lagann" Suite
- Upgraded the entire suite to Vue 3.5.22, Vite 5.4, Pinia 3.0, Vue Router 4.6, Axios 1.13.1, Express 5.1, Helmet 8.1, and Electron 30.3 (SPA, API, CLI, desktop).
- SPA: `BaseField`/`SelectField` now rely on reactive props destructuring, `useId()` for accessible inputs, global toasts powered by `<Teleport defer>`, and `onWatcherCleanup()` + `AbortController` to cancel in-flight detail fetches.
- Express API 5.1 reports `vueTarget` 3.5.22 with a refreshed `features` inventory focused on Vue 3.5 additions.
- CLI (chalk 5.6, ora 8.1, node-fetch 3.3, yargs 17.7) gains a `meta` command to surface backend metadata while retaining full CRUD coverage.
- Electron desktop client (30.3) forwards metadata through the preload (`desktopConfig`), and documentation (README, history FR/EN/AR, portfolio) tracks the Vue 3.5 wave.

## 2024-03-04 | vue-3.4

### Vue 3.4 "Slam Dunk" Suite
- End-to-end upgrade to Vue 3.4.15, Vite 5.1, Pinia 2.1.7, Axios 1.6.7, and Electron 28 across SPA, API, CLI, and desktop targets.
- Vite SPA: `BaseField`/`SelectField` now expose `v-model` + `v-model:dirty` via `defineModel` setters, `useTemplateRef` drives auto-focus, and `RouterView` is wrapped in `Suspense`.
- Express API 4.18.3 reports `vueTarget` 3.4.15 and refreshed `features` (Vue 3.4 + Vite 5 + Electron 28) for SPA/CLI/desktop consumers.
- CLI and desktop clients reuse the new metadata (preload `desktopConfig`, unchanged CRUD commands) while staying in sync with the API.
- Documentation (README, history FR/EN/AR, portfolio) refreshed for the Vue 3.4 wave.

## 2023-08-08 | vue-3.3

### Vue 3.3 "Rurouni Kenshin" Suite
- Complete SPA rebuild on Vite 4.3 with Vue 3.3.4, Vue Router 4.2, and Pinia 2.1: `script setup` SFCs, `defineOptions`/`defineModel` macros, reusable form fields, and a responsive sidebar layout.
- Express API upgraded to 4.18.2 with Helmet 6, `vueTarget` set to 3.3.4, a new `features` inventory exposed through `/api/health` and `/api/meta`, and refreshed tooling (nodemon 2.0.22).
- CLI ESM refreshed (chalk 5.3, node-fetch 3.3, ora 6.3, yargs 17.7) with the `status` command echoing API-provided `features` alongside CRUD helpers.
- Electron desktop client moved to v24, able to load the Vite dev server (`VITE_DEV_SERVER_URL`) or the built `web/dist`, and exposing enriched `desktopConfig` metadata.
- README and portfolio entries updated to document Vue 3.3 use cases and the multi-client billing workflow.

## 2022-08-12 | vue-2.7

### Vue 2.7 "Naruto" Suite
- Downgraded to Vue 2.7.14 with Vue Router 3.5.4 while keeping the Composition API (`createApp`/`new Vue` shims, `useRoute`/`useRouter` fallbacks) and introducing the `/dashboard` hash route.
- Added a SPA dashboard backed by `/api/health` and `/api/meta` to surface uptime, CRUD totals, and desktop runtime info.
- Express API upgraded to 4.18.1 with refreshed dependencies (`nodemon` 2.0.19) and richer health/meta endpoints fed from the in-memory store.
- CLI modernised (chalk 5, node-fetch 3, ora 6, yargs 17.5) with a global `--json` flag and a `status` command to probe the API.
- Electron client moved to v19 (contextIsolation enabled, menu hidden, window openings denied) and CDN stack updated to Axios 0.27.2.

## 2021-08-14 | vue-3.2

### Vue 3.2 "Quintessential Quintuplets" Suite
- Upgraded to Vue 3.2.0 and Vue Router 4.0.11 (shared state enclosed in `effectScope`, `shallowReactive` for in-flight requests, `<Suspense>` around `router-view`, `app.config.unwrapInjectedRef` enabled).
- Added a dedicated Express 4.17 REST API (`api/server.js`) covering Clients/Products/Invoices/Details with automatic total recomputation and seeded demo data.
- Introduced cross-platform clients: Electron 13.2 app reusing the SPA and a Node CLI (`yargs`, `node-fetch`, `chalk`, `ora`) offering full CRUD coverage.
- `js/services.js` recognises injected API roots (desktop/CLI) while keeping Axios 0.18 compatibility for existing deployments.

## 2020-10-15 | vue-3.0

### Vue 3.0 "One Piece" Upgrade
- Migrated to Vue 3.0.0 with the Composition API and Vue Router 4.0.0-rc.3 (using `createApp`, `createRouter`, and a custom navigation slot for Bootstrap).
- Replaced option-based components with Composition API patterns (`useErrors`, `reactive`, `ref`, `watch`) while keeping the shared request caching via `pendingLoads`.
- Hardened the bootstrap (`app.config.errorHandler`, conditional devtools) without altering the Axios 0.18 client or REST contracts.
- Updated README and portfolio references to document the 2020 stack and integration guidance.

## 2019-02-07 | vue-2.6

### Vue.js 2.6 Refresh
- Upgraded to Vue 2.6.1 and Vue Router 3.0.2 (new slot system, consistent active classes, default `scrollBehavior`).
- Adopted Axios 0.18 with normalised error payloads, shared HTTP client, and duplicate-load protection.
- Introduced a shared reactive store via `Vue.observable` so client/product lists are reused across CRUD screens.
- Updated README and portfolio entries to document the 2019 stack and recommended practices.

## 2017-10-17 | vue-2.5

### Vue.js 2.5 Upgrade
- Upgraded to Vue 2.5.3 and Vue Router 3.0.1 (official Vue 2.5 support, uniform active classes, scrollBehavior).
- Replaced vue-resource with Axios 0.16 (shared HTTP client with baseURL, JSON headers, normalised network errors).
- Enabled `Vue.config.errorHandler` and silenced `productionTip` for better diagnostics.
- Router now resets scroll position after navigation while keeping existing CRUD flows intact.
- README and portfolio entries updated to reflect the new stack.

## 2016-11-15 | vue-2.0

### Vue.js 2.0 Application for WebApiApp
This interface targets the **WebApiApp** (.NET Framework) project while adopting the ecosystem built around Vue 2.0.3, Vue Router 2.0.1, and vue-resource 1.0.3.

#### Key improvements
- Migration to Vue 2: new directives (`router-link`, `:key`, the `@`/`:` shortcuts), Router 2.x, and a root instance declared with `new Vue({ router })`.
- Components rewritten with Vue 2 options, sharing mixins and helpers for error handling and formatting.
- HTTP calls updated for vue-resource 1.x (`response.body`, default configuration, `API_ROOT` override).
- Full retention of the CRUD journeys (clients, products, invoices, invoice lines) and of all UI-side validations.

#### Structure
- `index.html`: entry point, CDN dependencies, and `<script type="text/x-template">` layout snippets.
- `css/app.css`: supplemental Bootstrap styling.
- `js/services.js`: vue-resource configuration, URL construction, and exposure of `apiService`.
- `js/app.js`: utility mixins, Vue 2 components, router definition, and bootstrap code.

#### Prerequisites
1. Publish or host **WebApiApp** (IIS Express, IIS, self-host, etc.) and note the API root URL (`http://localhost:xxxx/api` by default).
2. Allow XHR requests to that URL (same origin or properly configured CORS).
3. Provide the authentication required by `[Authorize]` controllers (bearer token, cookie, IIS configuration, and so on).

#### Usage
1. Serve the static files (IIS, `http-server`, `lite-server`, etc.) or open `index.html` if the browser accepts cross-origin requests.
2. When the API lives on another host/port, define the constant before `js/services.js`:

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. Explore the interface:
   - **Clients**: create, update, delete.
   - **Products**: create, update, delete.
   - **Invoices**: create, update (while keeping detail lines), delete.
   - **Invoice details**: browse and edit line items live.

Error messages surface the responses returned by WebApiApp (validation issues, HTTP status codes, authentication problems). Adjust `js/app.js` (the `ErrorHandler` mixin) if your API exposes a different payload.

## 2015-12-03 | vue-1.0

### Vue.js Application for WebApiApp
This interface was built to consume the **WebApiApp** (.NET Framework) project using the Vue ecosystem: Vue 1.0, vue-router 0.7, and vue-resource 0.7.

#### Structure
- `index.html`: entry point with CDN dependencies and view templates.
- `css/app.css`: complementary styling.
- `js/services.js`: vue-resource configuration and a thin HTTP wrapper.
- `js/app.js`: router declaration and CRUD components (clients, products, invoices, details).

#### Prerequisites
1. Publish or host **WebApiApp** (for instance IIS Express or IIS) and note the API root URL (`http://localhost:xxxx/api` by default).
2. Ensure the browser allows XHR calls to that endpoint (same origin or CORS enabled).
3. Web API controllers require `[Authorize]`: provide a token or configure authentication for your environment.

#### Usage
1. Serve the static files (IIS, `http-server`, built-in hosting, etc.) or open `index.html` directly if cross-origin requests are permitted.
2. When the API is not reachable from the same origin, insert before `js/services.js` in `index.html`:

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. Navigate through the UI:
   - **Clients**: create, update, delete.
   - **Products**: create, update, delete.
   - **Invoices**: create, update (keeping their details), delete.
   - **Invoice details**: manage line items with the dedicated view.

Error notifications relay the messages coming back from WebApiApp (validation failures, HTTP status codes, authentication problems).
