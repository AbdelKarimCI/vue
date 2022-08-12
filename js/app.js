(function (window) {
    'use strict';

    if (!window.Vue || !window.VueRouter || !window.apiService) {
        throw new Error('Vue, VueRouter et apiService doivent etre charges avant app.js');
    }

    var VueExports = window.Vue;
    var RouterExports = window.VueRouter;
    var apiService = window.apiService;

    var createApp = typeof VueExports.createApp === 'function' ? VueExports.createApp : null;
    var getCurrentInstance = typeof VueExports.getCurrentInstance === 'function' ? VueExports.getCurrentInstance : null;
    var effectScope = typeof VueExports.effectScope === 'function' ? VueExports.effectScope : null;
    var reactive = VueExports.reactive || VueExports.observable;
    var shallowReactive = VueExports.shallowReactive || function (value) {
        return reactive ? reactive(value) : value;
    };
    var ref = VueExports.ref;
    var computed = VueExports.computed;
    var watch = VueExports.watch;
    var onMounted = VueExports.onMounted;

    var createRouter = RouterExports.createRouter;
    var createWebHashHistory = RouterExports.createWebHashHistory;
    var useRoute = RouterExports.useRoute;
    var useRouter = RouterExports.useRouter;

    if (!effectScope) {
        effectScope = function () {
            return {
                run: function (fn) {
                    return typeof fn === 'function' ? fn() : undefined;
                },
                stop: function () {
                    /* noop */
                }
            };
        };
    }

    if (!reactive) {
        reactive = function (value) {
            return value;
        };
    }

    if (!useRouter) {
        useRouter = function () {
            if (!getCurrentInstance) {
                throw new Error('Impossible d\'utiliser useRouter sans getCurrentInstance.');
            }
            var instance = getCurrentInstance();
            if (!instance || !instance.proxy || !instance.proxy.$router) {
                throw new Error('Instance router indisponible.');
            }
            return instance.proxy.$router;
        };
    }

    if (!useRoute) {
        useRoute = function () {
            if (!getCurrentInstance) {
                throw new Error('Impossible d\'utiliser useRoute sans getCurrentInstance.');
            }
            var instance = getCurrentInstance();
            if (!instance || !instance.proxy || !instance.proxy.$route) {
                throw new Error('Instance route indisponible.');
            }
            return instance.proxy.$route;
        };
    }

    var sharedScope = effectScope();
    var sharedState = sharedScope.run(function () {
        return reactive({
            clients: [],
            produits: []
        });
    });

    var pendingLoads = shallowReactive({
        clients: null,
        produits: null
    });

    function useErrors() {
        var errors = ref([]);

        function resetErrors() {
            errors.value.splice(0, errors.value.length);
        }

        function pushError(message) {
            errors.value.push(message);
        }

        function handleHttpError(response) {
            resetErrors();

            if (!response) {
                pushError('Erreur inconnue.');
                return;
            }

            if (response.status === 0) {
                pushError('Impossible de joindre le service Web API.');
                return;
            }

            if (response.status === 401) {
                pushError('Authentification requise pour acceder a l\'API.');
            }

            var message;
            var body = response.data || response.body;

            if (body) {
                if (typeof body === 'string') {
                    message = body;
                } else if (body.Message) {
                    message = body.Message;
                } else if (body.error_description) {
                    message = body.error_description;
                } else if (body.error) {
                    message = body.error;
                } else if (body.errors && body.errors.length) {
                    message = body.errors.join(', ');
                }
            }

            if (message) {
                pushError(message);
            }

            if (!errors.value.length) {
                pushError('Erreur ' + response.status + ' : ' + (response.statusText || ''));
            }
        }

        return {
            errors: errors,
            resetErrors: resetErrors,
            pushError: pushError,
            handleHttpError: handleHttpError
        };
    }

    function getResponseData(response) {
        if (!response) {
            return null;
        }

        if (typeof response.data !== 'undefined') {
            return response.data;
        }

        if (typeof response.body !== 'undefined') {
            return response.body;
        }

        return null;
    }

    function pad(value) {
        return value < 10 ? '0' + value : String(value);
    }

    function formatDateForInput(date) {
        if (!date) {
            return '';
        }

        var parsed = date;
        if (typeof date === 'string') {
            parsed = new Date(date);
        }

        if (!(parsed instanceof Date) || isNaN(parsed.getTime())) {
            return '';
        }

        return parsed.getFullYear() + '-' + pad(parsed.getMonth() + 1) + '-' + pad(parsed.getDate());
    }

    function formatDateForApi(date) {
        if (!date) {
            return null;
        }

        var parsed = date;
        if (typeof date === 'string') {
            parsed = new Date(date);
        }

        if (parsed instanceof Date && !isNaN(parsed.getTime())) {
            return parsed.toISOString();
        }

        return null;
    }

    function formatDateDisplay(value) {
        if (!value) {
            return '-';
        }

        var parsed = value;
        if (typeof value === 'string') {
            parsed = new Date(value);
        }

        if (parsed instanceof Date && !isNaN(parsed.getTime())) {
            return pad(parsed.getDate()) + '/' + pad(parsed.getMonth() + 1) + '/' + parsed.getFullYear();
        }

        return value;
    }

    function formatCurrency(value) {
        if (value === null || typeof value === 'undefined') {
            return '-';
        }

        var number = parseFloat(value);
        if (isNaN(number)) {
            return value;
        }

        return number.toFixed(2) + ' EUR';
    }

    function formatDuration(seconds) {
        if (seconds === null || typeof seconds === 'undefined') {
            return '-';
        }

        var totalSeconds = Math.max(0, Math.floor(seconds));
        if (totalSeconds < 60) {
            return totalSeconds + ' s';
        }

        var minutes = Math.floor(totalSeconds / 60);
        var remainingSeconds = totalSeconds % 60;
        if (minutes < 60) {
            return minutes + ' min ' + remainingSeconds + ' s';
        }

        var hours = Math.floor(minutes / 60);
        var remainingMinutes = minutes % 60;
        if (hours < 24) {
            return hours + ' h ' + remainingMinutes + ' min';
        }

        var days = Math.floor(hours / 24);
        var remainingHours = hours % 24;
        return days + ' j ' + remainingHours + ' h';
    }

    function getDesktopRuntime() {
        if (window.desktopConfig && window.desktopConfig.versions) {
            return window.desktopConfig.versions;
        }
        return null;
    }

    function copyClient(source) {
        return {
            identifiant: source ? source.Identifiant : '',
            nom: source ? source.Nom : '',
            email: source ? source.Email : ''
        };
    }

    function copyProduit(source) {
        return {
            reference: source ? source.Reference : '',
            designation: source ? source.Designation : '',
            prixUnitaire: source ? parseFloat(source.PrixUnitaire || 0) : 0
        };
    }

    function defaultFactureForm() {
        return {
            numero: '',
            dateEmission: formatDateForInput(new Date()),
            clientIdentifiant: ''
        };
    }

    function defaultDetailForm() {
        return {
            reference: '',
            quantite: 1,
            prixUnitaire: 0
        };
    }

    function fillClientForm(target, client) {
        var data = copyClient(client);
        target.identifiant = data.identifiant;
        target.nom = data.nom;
        target.email = data.email;
    }

    function fillProduitForm(target, produit) {
        var data = copyProduit(produit);
        target.reference = data.reference;
        target.designation = data.designation;
        target.prixUnitaire = data.prixUnitaire;
    }

    function fillFactureForm(target, facture) {
        var data = facture ? {
            numero: facture.Numero || '',
            dateEmission: formatDateForInput(facture.DateEmission),
            clientIdentifiant: facture.Client ? facture.Client.Identifiant || '' : ''
        } : defaultFactureForm();

        target.numero = data.numero;
        target.dateEmission = data.dateEmission;
        target.clientIdentifiant = data.clientIdentifiant;
    }

    function fillDetailForm(target, detail) {
        var data = detail ? {
            reference: detail.Produit ? detail.Produit.Reference : '',
            quantite: detail.Quantite,
            prixUnitaire: detail.PrixUnitaire
        } : defaultDetailForm();

        target.reference = data.reference || '';
        target.quantite = data.quantite || 1;
        target.prixUnitaire = data.prixUnitaire || 0;
    }

    function loadClients(force) {
        if (!force) {
            if (sharedState.clients.length) {
                return Promise.resolve(sharedState.clients);
            }

            if (pendingLoads.clients) {
                return pendingLoads.clients;
            }
        }

        var request = apiService.listClients().then(function (response) {
            var data = getResponseData(response) || [];
            sharedState.clients = data;
            pendingLoads.clients = null;
            return data;
        }, function (error) {
            pendingLoads.clients = null;
            return Promise.reject(error);
        });

        pendingLoads.clients = request;
        return request;
    }

    function loadProduits(force) {
        if (!force) {
            if (sharedState.produits.length) {
                return Promise.resolve(sharedState.produits);
            }

            if (pendingLoads.produits) {
                return pendingLoads.produits;
            }
        }

        var request = apiService.listProduits().then(function (response) {
            var data = getResponseData(response) || [];
            sharedState.produits = data;
            pendingLoads.produits = null;
            return data;
        }, function (error) {
            pendingLoads.produits = null;
            return Promise.reject(error);
        });

        pendingLoads.produits = request;
        return request;
    }

    var DashboardView = {
        template: '#dashboard-template',
        setup: function () {
            var loading = ref(false);
            var health = ref(null);
            var lastUpdated = ref(null);
            var runtime = ref(getDesktopRuntime());
            var errorsApi = useErrors();

            function fetchHealth() {
                errorsApi.resetErrors();
                loading.value = true;

                return apiService.getHealth().then(function (response) {
                    loading.value = false;
                    health.value = getResponseData(response) || {};
                    lastUpdated.value = new Date();
                    return health.value;
                }, function (error) {
                    loading.value = false;
                    errorsApi.handleHttpError(error);
                    return Promise.reject(error);
                });
            }

            function refresh() {
                fetchHealth();
            }

            function syncRuntime() {
                if (!runtime.value) {
                    runtime.value = getDesktopRuntime();
                }
            }

            var statusLabel = computed(function () {
                var data = health.value || {};
                var status = data.status || 'inconnu';
                return String(status).toUpperCase();
            });

            var statusClass = computed(function () {
                return statusLabel.value === 'OK' ? 'text-success' : 'text-warning';
            });

            var meta = computed(function () {
                var data = health.value || {};
                return data.meta || {};
            });

            var totals = computed(function () {
                var metaValue = meta.value || {};
                return metaValue.totals || null;
            });

            var metaVersion = computed(function () {
                var metaValue = meta.value || {};
                return metaValue.version || '-';
            });

            var metaVueTarget = computed(function () {
                var metaValue = meta.value || {};
                return metaValue.vueTarget || '-';
            });

            var uptimeLabel = computed(function () {
                var data = health.value || {};
                if (typeof data.uptime !== 'number') {
                    return '-';
                }
                return formatDuration(data.uptime);
            });

            var lastUpdatedLabel = computed(function () {
                if (!lastUpdated.value) {
                    return '-';
                }
                return formatDateDisplay(lastUpdated.value);
            });

            onMounted(function () {
                syncRuntime();
                fetchHealth();
            });

            return {
                errors: errorsApi.errors,
                loading: loading,
                statusLabel: statusLabel,
                statusClass: statusClass,
                uptimeLabel: uptimeLabel,
                metaVersion: metaVersion,
                metaVueTarget: metaVueTarget,
                totals: totals,
                refresh: refresh,
                runtime: runtime,
                lastUpdatedLabel: lastUpdatedLabel
            };
        }
    };

    var ClientsView = {
        template: '#clients-template',
        setup: function () {
            var loading = ref(false);
            var editorVisible = ref(false);
            var editingIdentifiant = ref(null);
            var form = reactive(copyClient());
            var errorsApi = useErrors();

            var clients = computed(function () {
                return sharedState.clients;
            });

            var showEditor = computed(function () {
                return editorVisible.value;
            });

            var isEditing = computed(function () {
                return editingIdentifiant.value !== null;
            });

            var editorTitle = computed(function () {
                return isEditing.value ? 'Modifier le client' : 'Creer un client';
            });

            function fetchClients(options) {
                var force = options && options.force;

                if (!force && sharedState.clients.length) {
                    return Promise.resolve(sharedState.clients);
                }

                loading.value = true;

                return loadClients(force).then(function (data) {
                    loading.value = false;
                    return data;
                }, function (error) {
                    loading.value = false;
                    errorsApi.handleHttpError(error);
                    return Promise.reject(error);
                });
            }

            function startCreate() {
                errorsApi.resetErrors();
                fillClientForm(form, null);
                editingIdentifiant.value = null;
                editorVisible.value = true;
            }

            function startEdit(client) {
                errorsApi.resetErrors();
                fillClientForm(form, client);
                editingIdentifiant.value = client.Identifiant;
                editorVisible.value = true;
            }

            function cancel() {
                errorsApi.resetErrors();
                fillClientForm(form, null);
                editingIdentifiant.value = null;
                editorVisible.value = false;
            }

            function save() {
                errorsApi.resetErrors();

                if (!form.identifiant) {
                    errorsApi.pushError('L\'identifiant est requis.');
                }

                if (!form.nom) {
                    errorsApi.pushError('Le nom est requis.');
                }

                if (errorsApi.errors.value.length) {
                    return;
                }

                var payload = {
                    Identifiant: form.identifiant,
                    Nom: form.nom,
                    Email: form.email
                };

                var action = isEditing.value ?
                    apiService.updateClient(editingIdentifiant.value, payload) :
                    apiService.createClient(payload);

                action.then(function () {
                    fetchClients({ force: true });
                    cancel();
                }, function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            function remove(client) {
                errorsApi.resetErrors();

                if (!window.confirm('Supprimer le client "' + client.Identifiant + '" ?')) {
                    return;
                }

                apiService.deleteClient(client.Identifiant).then(function () {
                    fetchClients({ force: true });
                }, function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            onMounted(function () {
                fetchClients();
            });

            return {
                errors: errorsApi.errors,
                loading: loading,
                form: form,
                clients: clients,
                showEditor: showEditor,
                isEditing: isEditing,
                editorTitle: editorTitle,
                fetchClients: fetchClients,
                startCreate: startCreate,
                startEdit: startEdit,
                cancel: cancel,
                save: save,
                remove: remove
            };
        }
    };

    var ProduitsView = {
        template: '#produits-template',
        setup: function () {
            var loading = ref(false);
            var editorVisible = ref(false);
            var editingReference = ref(null);
            var form = reactive(copyProduit());
            var errorsApi = useErrors();

            var produits = computed(function () {
                return sharedState.produits;
            });

            var showEditor = computed(function () {
                return editorVisible.value;
            });

            var isEditing = computed(function () {
                return editingReference.value !== null;
            });

            var editorTitle = computed(function () {
                return isEditing.value ? 'Modifier le produit' : 'Creer un produit';
            });

            function fetchProduits(options) {
                var force = options && options.force;

                if (!force && sharedState.produits.length) {
                    return Promise.resolve(sharedState.produits);
                }

                loading.value = true;

                return loadProduits(force).then(function (data) {
                    loading.value = false;
                    return data;
                }, function (error) {
                    loading.value = false;
                    errorsApi.handleHttpError(error);
                    return Promise.reject(error);
                });
            }

            function startCreate() {
                errorsApi.resetErrors();
                fillProduitForm(form, null);
                editingReference.value = null;
                editorVisible.value = true;
            }

            function startEdit(produit) {
                errorsApi.resetErrors();
                fillProduitForm(form, produit);
                editingReference.value = produit.Reference;
                editorVisible.value = true;
            }

            function cancel() {
                errorsApi.resetErrors();
                fillProduitForm(form, null);
                editingReference.value = null;
                editorVisible.value = false;
            }

            function save() {
                errorsApi.resetErrors();

                if (!form.reference) {
                    errorsApi.pushError('La reference est requise.');
                }

                if (!form.designation) {
                    errorsApi.pushError('La designation est requise.');
                }

                if (form.prixUnitaire === null || typeof form.prixUnitaire === 'undefined' || isNaN(form.prixUnitaire)) {
                    errorsApi.pushError('Le prix unitaire doit etre un nombre.');
                }

                if (errorsApi.errors.value.length) {
                    return;
                }

                var payload = {
                    Reference: form.reference,
                    Designation: form.designation,
                    PrixUnitaire: parseFloat(form.prixUnitaire)
                };

                var action = isEditing.value ?
                    apiService.updateProduit(editingReference.value, payload) :
                    apiService.createProduit(payload);

                action.then(function () {
                    fetchProduits({ force: true });
                    cancel();
                }, function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            function remove(produit) {
                errorsApi.resetErrors();

                if (!window.confirm('Supprimer le produit "' + produit.Reference + '" ?')) {
                    return;
                }

                apiService.deleteProduit(produit.Reference).then(function () {
                    fetchProduits({ force: true });
                }, function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            onMounted(function () {
                fetchProduits();
            });

            return {
                errors: errorsApi.errors,
                loading: loading,
                form: form,
                produits: produits,
                showEditor: showEditor,
                isEditing: isEditing,
                editorTitle: editorTitle,
                formatCurrency: formatCurrency,
                fetchProduits: fetchProduits,
                startCreate: startCreate,
                startEdit: startEdit,
                cancel: cancel,
                save: save,
                remove: remove
            };
        }
    };

    var FacturesView = {
        template: '#factures-template',
        setup: function () {
            var router = useRouter();
            var loading = ref(false);
            var factures = ref([]);
            var editorVisible = ref(false);
            var editingNumero = ref(null);
            var form = reactive(defaultFactureForm());
            var errorsApi = useErrors();

            var clients = computed(function () {
                return sharedState.clients;
            });

            var showEditor = computed(function () {
                return editorVisible.value;
            });

            var isEditing = computed(function () {
                return editingNumero.value !== null;
            });

            var editorTitle = computed(function () {
                return isEditing.value ? 'Modifier la facture' : 'Creer une facture';
            });

            function fetchFactures() {
                loading.value = true;

                apiService.listFactures().then(function (response) {
                    factures.value = getResponseData(response) || [];
                    loading.value = false;
                }, function (error) {
                    loading.value = false;
                    errorsApi.handleHttpError(error);
                });
            }

            function startCreate() {
                errorsApi.resetErrors();
                fillFactureForm(form, null);
                editingNumero.value = null;
                editorVisible.value = true;

                loadClients(false).catch(function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            function startEdit(facture) {
                errorsApi.resetErrors();
                fillFactureForm(form, facture);
                editingNumero.value = facture.Numero;
                editorVisible.value = true;

                loadClients(false).catch(function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            function cancel() {
                errorsApi.resetErrors();
                fillFactureForm(form, null);
                editingNumero.value = null;
                editorVisible.value = false;
            }

            function findClientById(identifiant) {
                var list = clients.value || [];
                for (var i = 0; i < list.length; i++) {
                    if (list[i].Identifiant === identifiant) {
                        return list[i];
                    }
                }
                return null;
            }

            function save() {
                errorsApi.resetErrors();

                if (!form.numero) {
                    errorsApi.pushError('Le numero est requis.');
                }

                if (!form.dateEmission) {
                    errorsApi.pushError('La date d\'emission est requise.');
                }

                var selectedClient = findClientById(form.clientIdentifiant);
                if (!selectedClient) {
                    errorsApi.pushError('Un client doit etre selectionne.');
                }

                if (errorsApi.errors.value.length) {
                    return;
                }

                var payload = {
                    Numero: form.numero,
                    DateEmission: formatDateForApi(form.dateEmission),
                    Client: selectedClient,
                    Details: []
                };

                if (isEditing.value) {
                    var existing = null;
                    for (var i = 0; i < factures.value.length; i++) {
                        if (factures.value[i].Numero === editingNumero.value) {
                            existing = factures.value[i];
                            break;
                        }
                    }
                    if (existing && existing.Details) {
                        payload.Details = existing.Details;
                    }
                }

                var action = isEditing.value ?
                    apiService.updateFacture(editingNumero.value, payload) :
                    apiService.createFacture(payload);

                action.then(function () {
                    fetchFactures();
                    cancel();
                }, function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            function remove(facture) {
                errorsApi.resetErrors();

                if (!window.confirm('Supprimer la facture "' + facture.Numero + '" ?')) {
                    return;
                }

                apiService.deleteFacture(facture.Numero).then(function () {
                    fetchFactures();
                }, function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            function viewDetails(facture) {
                router.push({
                    name: 'facture-details',
                    params: { numero: facture.Numero }
                });
            }

            onMounted(function () {
                loadClients(false).catch(function (error) {
                    errorsApi.handleHttpError(error);
                });
                fetchFactures();
            });

            return {
                errors: errorsApi.errors,
                loading: loading,
                factures: factures,
                form: form,
                clients: clients,
                showEditor: showEditor,
                isEditing: isEditing,
                editorTitle: editorTitle,
                formatCurrency: formatCurrency,
                formatDate: formatDateDisplay,
                startCreate: startCreate,
                startEdit: startEdit,
                cancel: cancel,
                save: save,
                remove: remove,
                viewDetails: viewDetails
            };
        }
    };

    var FactureDetailsView = {
        template: '#facture-details-template',
        setup: function () {
            var route = useRoute();
            var currentNumero = ref(route && route.params ? route.params.numero : null);
            var loading = ref(false);
            var facture = ref({
                Numero: '',
                DateEmission: null,
                Client: { Identifiant: '', Nom: '', Email: '' },
                Details: [],
                TotalHT: 0
            });
            var details = ref([]);
            var form = reactive(defaultDetailForm());
            var isEditing = ref(false);
            var errorsApi = useErrors();

            var produits = computed(function () {
                return sharedState.produits;
            });

            var editorTitle = computed(function () {
                return isEditing.value ? 'Modifier le detail' : 'Ajouter un detail';
            });

            function updateRouteState(newRoute) {
                if (newRoute) {
                    route = newRoute;
                }
                var params = (route && route.params) || {};
                currentNumero.value = params.numero || null;
            }

            if (!RouterExports.useRoute && getCurrentInstance) {
                var instance = getCurrentInstance();
                if (instance && instance.proxy && typeof instance.proxy.$watch === 'function') {
                    instance.proxy.$watch('$route', function (value) {
                        updateRouteState(value);
                    });
                }
            }

            updateRouteState(route);

            watch(function () {
                var params = (route && route.params) || {};
                return params.numero || null;
            }, function (numero) {
                if (numero !== currentNumero.value) {
                    currentNumero.value = numero || null;
                }
            }, { immediate: true });

            function loadData() {
                var numero = currentNumero.value;

                if (!numero) {
                    return;
                }

                errorsApi.resetErrors();
                loading.value = true;

                apiService.getFacture(numero).then(function (response) {
                    var data = getResponseData(response);
                    if (data) {
                        facture.value = data;
                    }
                }, function (error) {
                    errorsApi.handleHttpError(error);
                });

                apiService.listFactureDetails(numero).then(function (response) {
                    details.value = getResponseData(response) || [];
                    loading.value = false;
                }, function (error) {
                    loading.value = false;
                    errorsApi.handleHttpError(error);
                });

                loadProduits(false).catch(function (error) {
                    errorsApi.handleHttpError(error);
                });

                cancel();
            }

            function findProduit(reference) {
                var list = produits.value || [];
                for (var i = 0; i < list.length; i++) {
                    if (list[i].Reference === reference) {
                        return list[i];
                    }
                }
                return null;
            }

            function cancel() {
                errorsApi.resetErrors();
                fillDetailForm(form, null);
                isEditing.value = false;
            }

            function startEdit(detail) {
                errorsApi.resetErrors();
                fillDetailForm(form, detail);
                isEditing.value = true;
            }

            function save() {
                errorsApi.resetErrors();

                var numero = currentNumero.value;
                if (!numero) {
                    errorsApi.pushError('Facture introuvable.');
                    return;
                }

                if (!form.reference) {
                    errorsApi.pushError('Le produit est requis.');
                }

                if (!form.quantite || isNaN(form.quantite) || form.quantite <= 0) {
                    errorsApi.pushError('La quantite doit etre un nombre positif.');
                }

                if (form.prixUnitaire === null || typeof form.prixUnitaire === 'undefined' || isNaN(form.prixUnitaire)) {
                    errorsApi.pushError('Le prix unitaire doit etre un nombre.');
                }

                var produit = findProduit(form.reference);
                if (!produit) {
                    errorsApi.pushError('Produit introuvable.');
                }

                if (errorsApi.errors.value.length) {
                    return;
                }

                var payload = {
                    Produit: produit,
                    Quantite: parseInt(form.quantite, 10),
                    PrixUnitaire: parseFloat(form.prixUnitaire),
                    TotalLigne: parseFloat(form.quantite * form.prixUnitaire)
                };

                var action = isEditing.value ?
                    apiService.updateFactureDetail(numero, form.reference, payload) :
                    apiService.createFactureDetail(numero, payload);

                action.then(function () {
                    loadData();
                }, function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            function remove(detail) {
                errorsApi.resetErrors();

                if (!window.confirm('Supprimer le detail pour le produit "' + detail.Produit.Reference + '" ?')) {
                    return;
                }

                var numero = currentNumero.value;
                if (!numero) {
                    errorsApi.pushError('Facture introuvable.');
                    return;
                }

                apiService.deleteFactureDetail(numero, detail.Produit.Reference).then(function () {
                    loadData();
                }, function (error) {
                    errorsApi.handleHttpError(error);
                });
            }

            watch(function () {
                return form.reference;
            }, function (value) {
                if (isEditing.value) {
                    return;
                }

                var produit = findProduit(value);
                if (produit) {
                    form.prixUnitaire = parseFloat(produit.PrixUnitaire || 0);
                }
            });

            watch(currentNumero, function (numero) {
                if (numero) {
                    loadData();
                }
            });

            onMounted(function () {
                loadData();
            });

            return {
                errors: errorsApi.errors,
                loading: loading,
                facture: facture,
                details: details,
                produits: produits,
                form: form,
                isEditing: isEditing,
                editorTitle: editorTitle,
                formatCurrency: formatCurrency,
                formatDate: formatDateDisplay,
                cancel: cancel,
                startEdit: startEdit,
                save: save,
                remove: remove
            };
        }
    };

    var routes = [
        { path: '/dashboard', component: DashboardView },
        { path: '/clients', component: ClientsView },
        { path: '/produits', component: ProduitsView },
        { path: '/factures', component: FacturesView },
        { path: '/factures/:numero', name: 'facture-details', component: FactureDetailsView }
    ];

    var usingRouter4 = typeof createRouter === 'function';
    if (usingRouter4) {
        routes.push({ path: '/', redirect: '/dashboard' });
        routes.push({ path: '/:pathMatch(.*)*', redirect: '/dashboard' });
    } else {
        routes.push({ path: '/', redirect: '/dashboard' });
        routes.push({ path: '*', redirect: '/dashboard' });
    }

    function configureAppConfig(config) {
        if (!config) {
            return;
        }
        if (typeof config.errorHandler === 'undefined' || config.errorHandler === null) {
            config.errorHandler = function (err, instance, info) {
                if (window.console && typeof window.console.error === 'function') {
                    window.console.error('[Vue error] ' + info, err);
                }
            };
        }
        if (typeof config.devtools !== 'undefined') {
            config.devtools = true;
        }
        if (typeof config.unwrapInjectedRef !== 'undefined') {
            config.unwrapInjectedRef = true;
        }
    }

    var router;
    if (usingRouter4) {
        var historyFactory = createWebHashHistory || RouterExports.createWebHashHistory || RouterExports.createWebHistory;
        router = createRouter({
            history: historyFactory ? historyFactory() : undefined,
            linkActiveClass: 'active',
            linkExactActiveClass: 'active',
            scrollBehavior: function () {
                return { left: 0, top: 0 };
            },
            routes: routes
        });
    } else {
        if (typeof VueExports.use === 'function' && RouterExports && RouterExports.install) {
            VueExports.use(RouterExports);
        }
        router = new RouterExports({
            mode: 'hash',
            linkActiveClass: 'active',
            linkExactActiveClass: 'active',
            scrollBehavior: function () {
                return { x: 0, y: 0 };
            },
            routes: routes
        });
    }

    if (createApp) {
        var app = createApp({});
        configureAppConfig(app.config);
        if (typeof app.use === 'function') {
            app.use(router);
        }
        app.mount('#app');
    } else {
        configureAppConfig(VueExports.config);
        /* eslint-disable no-new */
        new VueExports({
            el: '#app',
            router: router
        });
        /* eslint-enable no-new */
    }
})(window);
