(function (window) {
    'use strict';

    if (!window.Vue || !window.apiService) {
        throw new Error('Vue et apiService doivent etre charges avant app.js');
    }

    Vue.config.productionTip = false;

    if (typeof Vue.config.devtools === 'undefined') {
        Vue.config.devtools = true;
    }

    if (Vue.config.errorHandler == null) {
        Vue.config.errorHandler = function (err, vm, info) {
            if (window.console && typeof window.console.error === 'function') {
                window.console.error('[Vue error] ' + info, err);
            }
        };
    }

    var sharedState = Vue.observable({
        clients: [],
        produits: []
    });

    var pendingLoads = {
        clients: null,
        produits: null
    };

    var ErrorHandler = {
        methods: {
            resetErrors: function () {
                if (this.errors && this.errors.splice) {
                    this.errors.splice(0, this.errors.length);
                }
            },
            handleHttpError: function (response) {
                this.resetErrors();
                var message;

                if (!response) {
                    this.errors.push('Erreur inconnue.');
                    return;
                }

                if (response.status === 0) {
                    this.errors.push('Impossible de joindre le service Web API.');
                    return;
                }

                if (response.status === 401) {
                    this.errors.push('Authentification requise pour acceder a l\'API.');
                }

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
                    this.errors.push(message);
                }

                if (!this.errors.length) {
                    this.errors.push('Erreur ' + response.status + ' : ' + response.statusText);
                }
            }
        }
    };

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

        return number.toFixed(2) + ' €';
    }

    var ClientsView = {
        template: '#clients-template',
        mixins: [ErrorHandler],
        data: function () {
            return {
                state: sharedState,
                loading: false,
                form: copyClient(),
                editingIdentifiant: null,
                editorVisible: false,
                errors: []
            };
        },
        computed: {
            clients: function () {
                return this.state.clients;
            },
            showEditor: function () {
                return this.editorVisible;
            },
            isEditing: function () {
                return this.editingIdentifiant !== null;
            },
            editorTitle: function () {
                return this.isEditing ? 'Modifier le client' : 'Creer un client';
            }
        },
        created: function () {
            this.fetchClients();
        },
        methods: {
            fetchClients: function (options) {
                var self = this;
                var force = options && options.force;

                if (!force && self.clients.length) {
                    return Promise.resolve(self.clients);
                }

                self.loading = true;

                return loadClients(force).then(function (data) {
                    self.loading = false;
                    return data;
                }, function (error) {
                    self.loading = false;
                    self.handleHttpError(error);
                    return Promise.reject(error);
                });
            },
            startCreate: function () {
                this.resetErrors();
                this.form = copyClient();
                this.editingIdentifiant = null;
                this.editorVisible = true;
            },
            startEdit: function (client) {
                this.resetErrors();
                this.form = copyClient(client);
                this.editingIdentifiant = client.Identifiant;
                this.editorVisible = true;
            },
            cancel: function () {
                this.resetErrors();
                this.form = copyClient();
                this.editingIdentifiant = null;
                this.editorVisible = false;
            },
            save: function () {
                var self = this;
                self.resetErrors();

                if (!self.form.identifiant) {
                    self.errors.push('L\'identifiant est requis.');
                }

                if (!self.form.nom) {
                    self.errors.push('Le nom est requis.');
                }

                if (self.errors.length) {
                    return;
                }

                var payload = {
                    Identifiant: self.form.identifiant,
                    Nom: self.form.nom,
                    Email: self.form.email
                };

                var action = self.isEditing ?
                    apiService.updateClient(self.editingIdentifiant, payload) :
                    apiService.createClient(payload);

                action.then(function () {
                    self.fetchClients({ force: true });
                    self.cancel();
                }, function (error) {
                    self.handleHttpError(error);
                });
            },
            remove: function (client) {
                var self = this;
                self.resetErrors();

                if (!window.confirm('Supprimer le client "' + client.Identifiant + '" ?')) {
                    return;
                }

                apiService.deleteClient(client.Identifiant).then(function () {
                    self.fetchClients({ force: true });
                }, function (error) {
                    self.handleHttpError(error);
                });
            }
        }
    };

    var ProduitsView = {
        template: '#produits-template',
        mixins: [ErrorHandler],
        data: function () {
            return {
                state: sharedState,
                loading: false,
                form: copyProduit(),
                editingReference: null,
                editorVisible: false,
                errors: []
            };
        },
        computed: {
            produits: function () {
                return this.state.produits;
            },
            showEditor: function () {
                return this.editorVisible;
            },
            isEditing: function () {
                return this.editingReference !== null;
            },
            editorTitle: function () {
                return this.isEditing ? 'Modifier le produit' : 'Creer un produit';
            }
        },
        created: function () {
            this.fetchProduits();
        },
        methods: {
            formatCurrency: formatCurrency,
            fetchProduits: function (options) {
                var self = this;
                var force = options && options.force;

                if (!force && self.produits.length) {
                    return Promise.resolve(self.produits);
                }

                self.loading = true;

                return loadProduits(force).then(function (data) {
                    self.loading = false;
                    return data;
                }, function (error) {
                    self.loading = false;
                    self.handleHttpError(error);
                    return Promise.reject(error);
                });
            },
            startCreate: function () {
                this.resetErrors();
                this.form = copyProduit();
                this.editingReference = null;
                this.editorVisible = true;
            },
            startEdit: function (produit) {
                this.resetErrors();
                this.form = copyProduit(produit);
                this.editingReference = produit.Reference;
                this.editorVisible = true;
            },
            cancel: function () {
                this.resetErrors();
                this.form = copyProduit();
                this.editingReference = null;
                this.editorVisible = false;
            },
            save: function () {
                var self = this;
                self.resetErrors();

                if (!self.form.reference) {
                    self.errors.push('La reference est requise.');
                }

                if (!self.form.designation) {
                    self.errors.push('La designation est requise.');
                }

                if (self.form.prixUnitaire === null || typeof self.form.prixUnitaire === 'undefined' || isNaN(self.form.prixUnitaire)) {
                    self.errors.push('Le prix unitaire doit etre un nombre.');
                }

                if (self.errors.length) {
                    return;
                }

                var payload = {
                    Reference: self.form.reference,
                    Designation: self.form.designation,
                    PrixUnitaire: parseFloat(self.form.prixUnitaire)
                };

                var action = self.isEditing ?
                    apiService.updateProduit(self.editingReference, payload) :
                    apiService.createProduit(payload);

                action.then(function () {
                    self.fetchProduits({ force: true });
                    self.cancel();
                }, function (error) {
                    self.handleHttpError(error);
                });
            },
            remove: function (produit) {
                var self = this;
                self.resetErrors();

                if (!window.confirm('Supprimer le produit "' + produit.Reference + '" ?')) {
                    return;
                }

                apiService.deleteProduit(produit.Reference).then(function () {
                    self.fetchProduits({ force: true });
                }, function (error) {
                    self.handleHttpError(error);
                });
            }
        }
    };

    var FacturesView = {
        template: '#factures-template',
        mixins: [ErrorHandler],
        data: function () {
            return {
                state: sharedState,
                loading: false,
                factures: [],
                form: defaultFactureForm(),
                editingNumero: null,
                editorVisible: false,
                errors: []
            };
        },
        computed: {
            clients: function () {
                return this.state.clients;
            },
            showEditor: function () {
                return this.editorVisible;
            },
            isEditing: function () {
                return this.editingNumero !== null;
            },
            editorTitle: function () {
                return this.isEditing ? 'Modifier la facture' : 'Creer une facture';
            }
        },
        created: function () {
            var self = this;
            loadClients(false).catch(function (error) {
                self.handleHttpError(error);
            });
            this.fetchFactures();
        },
        methods: {
            formatCurrency: formatCurrency,
            formatDate: formatDateDisplay,
            fetchFactures: function () {
                var self = this;
                self.loading = true;
                apiService.listFactures().then(function (response) {
                    self.factures = getResponseData(response) || [];
                    self.loading = false;
                }, function (error) {
                    self.loading = false;
                    self.handleHttpError(error);
                });
            },
            startCreate: function () {
                this.resetErrors();
                this.form = defaultFactureForm();
                this.editingNumero = null;
                this.editorVisible = true;
                var self = this;
                loadClients(false).catch(function (error) {
                    self.handleHttpError(error);
                });
            },
            startEdit: function (facture) {
                this.resetErrors();
                this.form = {
                    numero: facture.Numero,
                    dateEmission: formatDateForInput(facture.DateEmission),
                    clientIdentifiant: facture.Client ? facture.Client.Identifiant : ''
                };
                this.editingNumero = facture.Numero;
                this.editorVisible = true;
                var self = this;
                loadClients(false).catch(function (error) {
                    self.handleHttpError(error);
                });
            },
            cancel: function () {
                this.resetErrors();
                this.form = defaultFactureForm();
                this.editingNumero = null;
                this.editorVisible = false;
            },
            findClientById: function (identifiant) {
                for (var i = 0; i < this.clients.length; i++) {
                    if (this.clients[i].Identifiant === identifiant) {
                        return this.clients[i];
                    }
                }
                return null;
            },
            save: function () {
                var self = this;
                self.resetErrors();

                if (!self.form.numero) {
                    self.errors.push('Le numero est requis.');
                }

                if (!self.form.dateEmission) {
                    self.errors.push('La date d\'emission est requise.');
                }

                var selectedClient = self.findClientById(self.form.clientIdentifiant);
                if (!selectedClient) {
                    self.errors.push('Un client doit etre selectionne.');
                }

                if (self.errors.length) {
                    return;
                }

                var payload = {
                    Numero: self.form.numero,
                    DateEmission: formatDateForApi(self.form.dateEmission),
                    Client: selectedClient,
                    Details: []
                };

                if (self.isEditing) {
                    var existing = null;
                    for (var i = 0; i < self.factures.length; i++) {
                        if (self.factures[i].Numero === self.editingNumero) {
                            existing = self.factures[i];
                            break;
                        }
                    }
                    if (existing && existing.Details) {
                        payload.Details = existing.Details;
                    }
                }

                var action = self.isEditing ?
                    apiService.updateFacture(self.editingNumero, payload) :
                    apiService.createFacture(payload);

                action.then(function () {
                    self.fetchFactures();
                    self.cancel();
                }, function (error) {
                    self.handleHttpError(error);
                });
            },
            remove: function (facture) {
                var self = this;
                self.resetErrors();

                if (!window.confirm('Supprimer la facture "' + facture.Numero + '" ?')) {
                    return;
                }

                apiService.deleteFacture(facture.Numero).then(function () {
                    self.fetchFactures();
                }, function (error) {
                    self.handleHttpError(error);
                });
            },
            viewDetails: function (facture) {
                this.$router.push({
                    name: 'facture-details',
                    params: { numero: facture.Numero }
                });
            }
        }
    };

    var FactureDetailsView = {
        template: '#facture-details-template',
        mixins: [ErrorHandler],
        data: function () {
            return {
                state: sharedState,
                facture: {
                    Numero: '',
                    DateEmission: null,
                    Client: { Identifiant: '', Nom: '', Email: '' },
                    Details: [],
                    TotalHT: 0
                },
                details: [],
                form: defaultDetailForm(),
                isEditing: false,
                loading: false,
                errors: []
            };
        },
        computed: {
            produits: function () {
                return this.state.produits;
            },
            editorTitle: function () {
                return this.isEditing ? 'Modifier le detail' : 'Ajouter un detail';
            }
        },
        created: function () {
            this.loadData();
        },
        watch: {
            '$route.params.numero': function () {
                this.loadData();
            },
            'form.reference': function (value) {
                if (this.isEditing) {
                    return;
                }
                var produit = this.findProduit(value);
                if (produit) {
                    this.form.prixUnitaire = parseFloat(produit.PrixUnitaire || 0);
                }
            }
        },
        methods: {
            formatCurrency: formatCurrency,
            formatDate: formatDateDisplay,
            loadData: function () {
                var self = this;
                var numero = self.$route.params.numero;

                if (!numero) {
                    return;
                }

                self.resetErrors();
                self.loading = true;

                apiService.getFacture(numero).then(function (response) {
                    var data = getResponseData(response);
                    if (data) {
                        self.facture = data;
                    }
                }, function (error) {
                    self.handleHttpError(error);
                });

                apiService.listFactureDetails(numero).then(function (response) {
                    self.details = getResponseData(response) || [];
                    self.loading = false;
                }, function (error) {
                    self.loading = false;
                    self.handleHttpError(error);
                });

                loadProduits(false).catch(function (error) {
                    self.handleHttpError(error);
                });

                self.cancel();
            },
            findProduit: function (reference) {
                for (var i = 0; i < this.produits.length; i++) {
                    if (this.produits[i].Reference === reference) {
                        return this.produits[i];
                    }
                }
                return null;
            },
            cancel: function () {
                this.resetErrors();
                this.form = defaultDetailForm();
                this.isEditing = false;
            },
            startEdit: function (detail) {
                this.resetErrors();
                this.form = {
                    reference: detail.Produit.Reference,
                    quantite: detail.Quantite,
                    prixUnitaire: detail.PrixUnitaire
                };
                this.isEditing = true;
            },
            save: function () {
                var self = this;
                var numero = self.$route.params.numero;
                self.resetErrors();

                if (!self.form.reference) {
                    self.errors.push('Le produit est requis.');
                }

                if (!self.form.quantite || isNaN(self.form.quantite) || self.form.quantite <= 0) {
                    self.errors.push('La quantite doit etre un nombre positif.');
                }

                if (self.form.prixUnitaire === null || typeof self.form.prixUnitaire === 'undefined' || isNaN(self.form.prixUnitaire)) {
                    self.errors.push('Le prix unitaire doit etre un nombre.');
                }

                var produit = self.findProduit(self.form.reference);
                if (!produit) {
                    self.errors.push('Produit introuvable.');
                }

                if (self.errors.length) {
                    return;
                }

                var payload = {
                    Produit: produit,
                    Quantite: parseInt(self.form.quantite, 10),
                    PrixUnitaire: parseFloat(self.form.prixUnitaire),
                    TotalLigne: parseFloat(self.form.quantite * self.form.prixUnitaire)
                };

                var action = self.isEditing ?
                    apiService.updateFactureDetail(numero, self.form.reference, payload) :
                    apiService.createFactureDetail(numero, payload);

                action.then(function () {
                    self.loadData();
                }, function (error) {
                    self.handleHttpError(error);
                });
            },
            remove: function (detail) {
                var self = this;
                self.resetErrors();

                if (!window.confirm('Supprimer le detail pour le produit "' + detail.Produit.Reference + '" ?')) {
                    return;
                }

                apiService.deleteFactureDetail(self.$route.params.numero, detail.Produit.Reference).then(function () {
                    self.loadData();
                }, function (error) {
                    self.handleHttpError(error);
                });
            }
        }
    };

    var router = new VueRouter({
        mode: 'hash',
        linkActiveClass: 'active',
        linkExactActiveClass: 'active',
        scrollBehavior: function () {
            return { x: 0, y: 0 };
        },
        routes: [
            { path: '/clients', component: ClientsView },
            { path: '/produits', component: ProduitsView },
            { path: '/factures', component: FacturesView },
            { path: '/factures/:numero', name: 'facture-details', component: FactureDetailsView },
            { path: '*', redirect: '/clients' }
        ]
    });

    new Vue({
        router: router
    }).$mount('#app');
})(window);
