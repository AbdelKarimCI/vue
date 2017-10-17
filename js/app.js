(function (window) {
    'use strict';

    if (!window.Vue || !window.apiService) {
        throw new Error('Vue et apiService doivent �tre charg�s avant app.js');
    }

    Vue.config.productionTip = false;

    if (Vue.config.errorHandler == null) {
        Vue.config.errorHandler = function (err, vm, info) {
            if (window.console && typeof window.console.error === 'function') {
                window.console.error('[Vue error] ' + info, err);
            }
        };
    }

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
                    this.errors.push('Authentification requise pour accéder à l\'API.');
                }

                var body = response.body || response.data;

                if (body) {
                    if (typeof body === 'string') {
                        message = body;
                    } else if (body.Message) {
                        message = body.Message;
                    } else if (body.error_description) {
                        message = body.error_description;
                    } else if (body.error) {
                        message = body.error;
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

        if (typeof response.body !== 'undefined') {
            return response.body;
        }

        return response.data;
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
                loading: false,
                clients: [],
                form: copyClient(),
                editingIdentifiant: null,
                editorVisible: false,
                errors: []
            };
        },
        computed: {
            showEditor: function () {
                return this.editorVisible;
            },
            isEditing: function () {
                return this.editingIdentifiant !== null;
            },
            editorTitle: function () {
                return this.isEditing ? 'Modifier le client' : 'Créer un client';
            }
        },
        created: function () {
            this.fetchClients();
        },
        methods: {
            fetchClients: function () {
                var self = this;
                self.loading = true;
                apiService.listClients().then(function (response) {
                    self.clients = getResponseData(response) || [];
                    self.loading = false;
                }, function (response) {
                    self.loading = false;
                    self.handleHttpError(response);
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

                var action = self.isEditing ? apiService.updateClient(self.editingIdentifiant, payload) : apiService.createClient(payload);

                action.then(function () {
                    self.fetchClients();
                    self.cancel();
                }, function (response) {
                    self.handleHttpError(response);
                });
            },
            remove: function (client) {
                var self = this;
                self.resetErrors();

                if (!window.confirm('Supprimer le client "' + client.Identifiant + '" ?')) {
                    return;
                }

                apiService.deleteClient(client.Identifiant).then(function () {
                    self.fetchClients();
                }, function (response) {
                    self.handleHttpError(response);
                });
            }
        }
    };

    var ProduitsView = {
        template: '#produits-template',
        mixins: [ErrorHandler],
        data: function () {
            return {
                loading: false,
                produits: [],
                form: copyProduit(),
                editingReference: null,
                editorVisible: false,
                errors: []
            };
        },
        computed: {
            showEditor: function () {
                return this.editorVisible;
            },
            isEditing: function () {
                return this.editingReference !== null;
            },
            editorTitle: function () {
                return this.isEditing ? 'Modifier le produit' : 'Créer un produit';
            }
        },
        created: function () {
            this.fetchProduits();
        },
        methods: {
            formatCurrency: formatCurrency,
            fetchProduits: function () {
                var self = this;
                self.loading = true;
                apiService.listProduits().then(function (response) {
                    self.produits = getResponseData(response) || [];
                    self.loading = false;
                }, function (response) {
                    self.loading = false;
                    self.handleHttpError(response);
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
                    self.errors.push('La référence est requise.');
                }

                if (!self.form.designation) {
                    self.errors.push('La désignation est requise.');
                }

                if (self.form.prixUnitaire === null || typeof self.form.prixUnitaire === 'undefined' || isNaN(self.form.prixUnitaire)) {
                    self.errors.push('Le prix unitaire doit être un nombre.');
                }

                if (self.errors.length) {
                    return;
                }

                var payload = {
                    Reference: self.form.reference,
                    Designation: self.form.designation,
                    PrixUnitaire: parseFloat(self.form.prixUnitaire)
                };

                var action = self.isEditing ? apiService.updateProduit(self.editingReference, payload) : apiService.createProduit(payload);

                action.then(function () {
                    self.fetchProduits();
                    self.cancel();
                }, function (response) {
                    self.handleHttpError(response);
                });
            },
            remove: function (produit) {
                var self = this;
                self.resetErrors();

                if (!window.confirm('Supprimer le produit "' + produit.Reference + '" ?')) {
                    return;
                }

                apiService.deleteProduit(produit.Reference).then(function () {
                    self.fetchProduits();
                }, function (response) {
                    self.handleHttpError(response);
                });
            }
        }
    };

    var FacturesView = {
        template: '#factures-template',
        mixins: [ErrorHandler],
        data: function () {
            return {
                loading: false,
                factures: [],
                clients: [],
                form: defaultFactureForm(),
                editingNumero: null,
                editorVisible: false,
                errors: []
            };
        },
        computed: {
            showEditor: function () {
                return this.editorVisible;
            },
            isEditing: function () {
                return this.editingNumero !== null;
            },
            editorTitle: function () {
                return this.isEditing ? 'Modifier la facture' : 'Créer une facture';
            }
        },
        created: function () {
            this.fetchClients();
            this.fetchFactures();
        },
        methods: {
            formatCurrency: formatCurrency,
            formatDate: formatDateDisplay,
            fetchClients: function () {
                var self = this;
                apiService.listClients().then(function (response) {
                    self.clients = getResponseData(response) || [];
                }, function (response) {
                    self.handleHttpError(response);
                });
            },
            fetchFactures: function () {
                var self = this;
                self.loading = true;
                apiService.listFactures().then(function (response) {
                    self.factures = getResponseData(response) || [];
                    self.loading = false;
                }, function (response) {
                    self.loading = false;
                    self.handleHttpError(response);
                });
            },
            startCreate: function () {
                this.resetErrors();
                this.form = defaultFactureForm();
                this.editingNumero = null;
                this.editorVisible = true;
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
                    self.errors.push('Le numéro est requis.');
                }

                if (!self.form.dateEmission) {
                    self.errors.push('La date d\'émission est requise.');
                }

                var selectedClient = self.findClientById(self.form.clientIdentifiant);
                if (!selectedClient) {
                    self.errors.push('Un client doit être sélectionné.');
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

                var action = self.isEditing ? apiService.updateFacture(self.editingNumero, payload) : apiService.createFacture(payload);

                action.then(function () {
                    self.fetchFactures();
                    self.cancel();
                }, function (response) {
                    self.handleHttpError(response);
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
                }, function (response) {
                    self.handleHttpError(response);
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
                facture: {
                    Numero: '',
                    DateEmission: null,
                    Client: { Identifiant: '', Nom: '', Email: '' },
                    Details: [],
                    TotalHT: 0
                },
                details: [],
                produits: [],
                form: defaultDetailForm(),
                isEditing: false,
                loading: false,
                errors: []
            };
        },
        computed: {
            editorTitle: function () {
                return this.isEditing ? 'Modifier le détail' : 'Ajouter un détail';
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
                }, function (response) {
                    self.handleHttpError(response);
                });

                apiService.listFactureDetails(numero).then(function (response) {
                    self.details = getResponseData(response) || [];
                    self.loading = false;
                }, function (response) {
                    self.loading = false;
                    self.handleHttpError(response);
                });

                apiService.listProduits().then(function (response) {
                    self.produits = getResponseData(response) || [];
                }, function (response) {
                    self.handleHttpError(response);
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
                    self.errors.push('La quantité doit être un nombre positif.');
                }

                if (self.form.prixUnitaire === null || typeof self.form.prixUnitaire === 'undefined' || isNaN(self.form.prixUnitaire)) {
                    self.errors.push('Le prix unitaire doit être un nombre.');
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

                var action = self.isEditing ? apiService.updateFactureDetail(numero, self.form.reference, payload) : apiService.createFactureDetail(numero, payload);

                action.then(function () {
                    self.loadData();
                }, function (response) {
                    self.handleHttpError(response);
                });
            },
            remove: function (detail) {
                var self = this;
                self.resetErrors();

                if (!window.confirm('Supprimer le détail pour le produit "' + detail.Produit.Reference + '" ?')) {
                    return;
                }

                apiService.deleteFactureDetail(self.$route.params.numero, detail.Produit.Reference).then(function () {
                    self.loadData();
                }, function (response) {
                    self.handleHttpError(response);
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


