(function (window) {
    'use strict';

    if (!window.Vue) {
        throw new Error('Vue doit être chargé avant services.js');
    }

    if (!window.VueResource) {
        throw new Error('VueResource (vue-resource) doit être chargé avant services.js');
    }

    Vue.use(window.VueResource);

    var API_ROOT = window.__API_ROOT__ || '/api';

    Vue.http.options.root = API_ROOT;
    Vue.http.options.emulateJSON = false;

    function buildUrl() {
        var parts = [];
        for (var i = 0; i < arguments.length; i++) {
            var value = arguments[i];
            if (value === null || typeof value === 'undefined') {
                continue;
            }
            parts.push(encodeURIComponent(value));
        }
        return parts.join('/');
    }

    window.apiService = {
        listClients: function () {
            return Vue.http.get('clients');
        },
        getClient: function (identifiant) {
            return Vue.http.get(buildUrl('clients', identifiant));
        },
        createClient: function (payload) {
            return Vue.http.post('clients', payload);
        },
        updateClient: function (identifiant, payload) {
            return Vue.http.put(buildUrl('clients', identifiant), payload);
        },
        deleteClient: function (identifiant) {
            return Vue.http.delete(buildUrl('clients', identifiant));
        },
        listProduits: function () {
            return Vue.http.get('produits');
        },
        getProduit: function (reference) {
            return Vue.http.get(buildUrl('produits', reference));
        },
        createProduit: function (payload) {
            return Vue.http.post('produits', payload);
        },
        updateProduit: function (reference, payload) {
            return Vue.http.put(buildUrl('produits', reference), payload);
        },
        deleteProduit: function (reference) {
            return Vue.http.delete(buildUrl('produits', reference));
        },
        listFactures: function () {
            return Vue.http.get('factures');
        },
        getFacture: function (numero) {
            return Vue.http.get(buildUrl('factures', numero));
        },
        createFacture: function (payload) {
            return Vue.http.post('factures', payload);
        },
        updateFacture: function (numero, payload) {
            return Vue.http.put(buildUrl('factures', numero), payload);
        },
        deleteFacture: function (numero) {
            return Vue.http.delete(buildUrl('factures', numero));
        },
        listFactureDetails: function (numero) {
            return Vue.http.get(buildUrl('factures', numero, 'details'));
        },
        getFactureDetail: function (numero, reference) {
            return Vue.http.get(buildUrl('factures', numero, 'details', reference));
        },
        createFactureDetail: function (numero, payload) {
            return Vue.http.post(buildUrl('factures', numero, 'details'), payload);
        },
        updateFactureDetail: function (numero, reference, payload) {
            return Vue.http.put(buildUrl('factures', numero, 'details', reference), payload);
        },
        deleteFactureDetail: function (numero, reference) {
            return Vue.http.delete(buildUrl('factures', numero, 'details', reference));
        }
    };
})(window);
