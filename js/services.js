(function (window) {
    'use strict';

    if (!window.Vue) {
        throw new Error('Vue doit etre charge avant services.js');
    }

    if (!window.axios) {
        throw new Error('Axios doit etre charge avant services.js');
    }

    var DESKTOP_API_ROOT = window.desktopConfig && window.desktopConfig.apiRoot;
    var API_ROOT = DESKTOP_API_ROOT || window.__API_ROOT__ || '/api';

    var http = window.axios.create({
        baseURL: API_ROOT,
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        withCredentials: false
    });

    function normalizePromise(promise) {
        return promise.catch(function (error) {
            if (error && error.response) {
                return Promise.reject(error.response);
            }
            if (error && error.request) {
                return Promise.reject({
                    status: 0,
                    statusText: error.message || 'Network error',
                    data: null
                });
            }
            return Promise.reject(error);
        });
    }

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
        getHealth: function () {
            return normalizePromise(http.get('health'));
        },
        getMeta: function () {
            return normalizePromise(http.get('meta'));
        },
        listClients: function () {
            return normalizePromise(http.get('clients'));
        },
        getClient: function (identifiant) {
            return normalizePromise(http.get(buildUrl('clients', identifiant)));
        },
        createClient: function (payload) {
            return normalizePromise(http.post('clients', payload));
        },
        updateClient: function (identifiant, payload) {
            return normalizePromise(http.put(buildUrl('clients', identifiant), payload));
        },
        deleteClient: function (identifiant) {
            return normalizePromise(http.delete(buildUrl('clients', identifiant)));
        },
        listProduits: function () {
            return normalizePromise(http.get('produits'));
        },
        getProduit: function (reference) {
            return normalizePromise(http.get(buildUrl('produits', reference)));
        },
        createProduit: function (payload) {
            return normalizePromise(http.post('produits', payload));
        },
        updateProduit: function (reference, payload) {
            return normalizePromise(http.put(buildUrl('produits', reference), payload));
        },
        deleteProduit: function (reference) {
            return normalizePromise(http.delete(buildUrl('produits', reference)));
        },
        listFactures: function () {
            return normalizePromise(http.get('factures'));
        },
        getFacture: function (numero) {
            return normalizePromise(http.get(buildUrl('factures', numero)));
        },
        createFacture: function (payload) {
            return normalizePromise(http.post('factures', payload));
        },
        updateFacture: function (numero, payload) {
            return normalizePromise(http.put(buildUrl('factures', numero), payload));
        },
        deleteFacture: function (numero) {
            return normalizePromise(http.delete(buildUrl('factures', numero)));
        },
        listFactureDetails: function (numero) {
            return normalizePromise(http.get(buildUrl('factures', numero, 'details')));
        },
        getFactureDetail: function (numero, reference) {
            return normalizePromise(http.get(buildUrl('factures', numero, 'details', reference)));
        },
        createFactureDetail: function (numero, payload) {
            return normalizePromise(http.post(buildUrl('factures', numero, 'details'), payload));
        },
        updateFactureDetail: function (numero, reference, payload) {
            return normalizePromise(http.put(buildUrl('factures', numero, 'details', reference), payload));
        },
        deleteFactureDetail: function (numero, reference) {
            return normalizePromise(http.delete(buildUrl('factures', numero, 'details', reference)));
        }
    };
})(window);
