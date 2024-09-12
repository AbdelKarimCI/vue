'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const pkg = require('./package.json');

const API_PREFIX = '/api';
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const app = express();
app.use(
    helmet({
        crossOriginResourcePolicy: false,
        crossOriginEmbedderPolicy: false
    })
);
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

/**
 * In-memory store (fit for demos/tests only).
 */
const store = {
    clients: new Map(),
    produits: new Map(),
    factures: new Map()
};

function buildMeta() {
    let totalDetails = 0;
    store.factures.forEach((facture) => {
        if (Array.isArray(facture.details)) {
            totalDetails += facture.details.length;
        }
    });

    return {
        name: pkg.name,
        version: pkg.version,
        vueTarget: '3.5.22',
        features: [
            'vue@3.5 reactive props destructuring, useId() et useTemplateRef stabilise',
            'pinia@3 + onWatcherCleanup pour annuler proprement les appels asynchrones',
            'Suspense global + Teleport defer pour les toasts applicatifs',
            'electron@30 preload desktopConfig synchronise avec la SPA'
        ],
        generatedAt: new Date().toISOString(),
        totals: {
            clients: store.clients.size,
            produits: store.produits.size,
            factures: store.factures.size,
            details: totalDetails
        }
    };
}

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function validateEmail(address) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
}

function ensureClient(payload) {
    if (!payload || !payload.identifiant || !payload.nom) {
        throw new Error('Client invalide : identifiant et nom requis.');
    }

    if (payload.email && !validateEmail(payload.email)) {
        throw new Error('Adresse email invalide.');
    }
}

function ensureProduit(payload) {
    if (!payload || !payload.reference || !payload.designation) {
        throw new Error('Produit invalide : reference et designation requises.');
    }

    if (payload.prixUnitaire == null || isNaN(payload.prixUnitaire) || payload.prixUnitaire < 0) {
        throw new Error('Produit invalide : prix unitaire doit etre positif.');
    }
}

function ensureFacture(payload) {
    if (!payload || !payload.Numero) {
        throw new Error('Facture invalide : numero requis.');
    }

    if (!payload.DateEmission) {
        throw new Error('Facture invalide : date d\'emission requise.');
    }

    const client = payload.Client;
    if (!client || !client.Identifiant || !store.clients.has(client.Identifiant)) {
        throw new Error('Facture invalide : client inconnu.');
    }

    if (!Array.isArray(payload.Details)) {
        payload.Details = [];
    }
}

function ensureDetail(payload) {
    if (!payload || !payload.Produit || !payload.Produit.Reference) {
        throw new Error('Detail invalide : produit requis.');
    }

    if (!store.produits.has(payload.Produit.Reference)) {
        throw new Error('Detail invalide : produit inconnu.');
    }

    if (payload.Quantite == null || isNaN(payload.Quantite) || payload.Quantite <= 0) {
        throw new Error('Detail invalide : quantite positive requise.');
    }

    if (payload.PrixUnitaire == null || isNaN(payload.PrixUnitaire)) {
        throw new Error('Detail invalide : prix unitaire numerique requis.');
    }
}

function recalculateFacture(factureRecord) {
    let total = 0;
    factureRecord.details.forEach((detail) => {
        detail.totalLigne = +(detail.quantite * detail.prixUnitaire).toFixed(2);
        total += detail.totalLigne;
    });
    factureRecord.totalHT = +total.toFixed(2);
}

function serializeClient(record) {
    return clone({
        Identifiant: record.identifiant,
        Nom: record.nom,
        Email: record.email || ''
    });
}

function serializeProduit(record) {
    return clone({
        Reference: record.reference,
        Designation: record.designation,
        PrixUnitaire: record.prixUnitaire
    });
}

function serializeDetail(detailRecord) {
    const produit = store.produits.get(detailRecord.produitReference) || {
        reference: detailRecord.produitReference,
        designation: 'Produit hors catalogue',
        prixUnitaire: detailRecord.prixUnitaire
    };
    return clone({
        Produit: serializeProduit(produit),
        Quantite: detailRecord.quantite,
        PrixUnitaire: detailRecord.prixUnitaire,
        TotalLigne: detailRecord.totalLigne
    });
}

function serializeFacture(record) {
    const client = store.clients.get(record.clientId);
    return clone({
        Numero: record.numero,
        DateEmission: record.dateEmission,
        Client: client ? serializeClient(client) : null,
        Details: record.details.map(serializeDetail),
        TotalHT: record.totalHT
    });
}

function seed() {
    store.clients.clear();
    store.produits.clear();
    store.factures.clear();

    const clients = [
        { identifiant: 'CLI-0001', nom: 'Acme Corp', email: 'contact@acme.test' },
        { identifiant: 'CLI-0002', nom: 'Wayne Enterprises', email: 'sales@wayne.test' },
        { identifiant: 'CLI-0003', nom: 'Stark Industries', email: 'billing@stark.test' }
    ];

    clients.forEach((client) => {
        store.clients.set(client.identifiant, client);
    });

    const produits = [
        { reference: 'PRD-001', designation: 'Licence SaaS', prixUnitaire: 99.99 },
        { reference: 'PRD-002', designation: 'Support premium', prixUnitaire: 249.50 },
        { reference: 'PRD-003', designation: 'Audit technique', prixUnitaire: 1499.00 }
    ];

    produits.forEach((produit) => {
        store.produits.set(produit.reference, produit);
    });

    const facture = {
        numero: 'FAC-2021-0001',
        dateEmission: new Date().toISOString(),
        clientId: 'CLI-0001',
        details: [
            { produitReference: 'PRD-001', quantite: 10, prixUnitaire: 99.99, totalLigne: 0 },
            { produitReference: 'PRD-002', quantite: 2, prixUnitaire: 249.50, totalLigne: 0 }
        ],
        totalHT: 0
    };

    recalculateFacture(facture);
    store.factures.set(facture.numero, facture);
}

function loadFacture(numero) {
    const record = store.factures.get(numero);
    if (!record) {
        const error = new Error('Facture introuvable');
        error.status = 404;
        throw error;
    }
    return record;
}

function loadDetail(numero, reference) {
    const facture = loadFacture(numero);
    const index = facture.details.findIndex((d) => d.produitReference === reference);
    if (index === -1) {
        const error = new Error('Detail de facture introuvable');
        error.status = 404;
        throw error;
    }
    return { facture, index };
}

const router = express.Router();

router.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        uptime: process.uptime(),
        meta: buildMeta()
    });
});

router.get('/meta', (_req, res) => {
    res.json(buildMeta());
});

router.get('/clients', (_req, res) => {
    res.json(Array.from(store.clients.values()).map(serializeClient));
});

router.post('/clients', (req, res, next) => {
    try {
        ensureClient(req.body);
        const identifiant = req.body.identifiant;

        if (store.clients.has(identifiant)) {
            res.status(409).json({ error: 'Client existe deja.' });
            return;
        }

        const record = {
            identifiant,
            nom: req.body.nom,
            email: req.body.email || ''
        };

        store.clients.set(identifiant, record);
        res.status(201).json(serializeClient(record));
    } catch (error) {
        next(error);
    }
});

router.get('/clients/:identifiant', (req, res) => {
    const client = store.clients.get(req.params.identifiant);
    if (!client) {
        res.status(404).json({ error: 'Client introuvable.' });
        return;
    }
    res.json(serializeClient(client));
});

router.put('/clients/:identifiant', (req, res, next) => {
    try {
        ensureClient({
            identifiant: req.params.identifiant,
            nom: req.body.nom,
            email: req.body.email
        });

        const existing = store.clients.get(req.params.identifiant);
        if (!existing) {
            res.status(404).json({ error: 'Client introuvable.' });
            return;
        }

        existing.nom = req.body.nom;
        existing.email = req.body.email || '';

        res.json(serializeClient(existing));
    } catch (error) {
        next(error);
    }
});

router.delete('/clients/:identifiant', (req, res) => {
    if (!store.clients.has(req.params.identifiant)) {
        res.status(404).json({ error: 'Client introuvable.' });
        return;
    }

    store.clients.delete(req.params.identifiant);
    res.status(204).end();
});

router.get('/produits', (_req, res) => {
    res.json(Array.from(store.produits.values()).map(serializeProduit));
});

router.post('/produits', (req, res, next) => {
    try {
        ensureProduit({
            reference: req.body.reference,
            designation: req.body.designation,
            prixUnitaire: req.body.prixUnitaire
        });

        if (store.produits.has(req.body.reference)) {
            res.status(409).json({ error: 'Produit existe deja.' });
            return;
        }

        const record = {
            reference: req.body.reference,
            designation: req.body.designation,
            prixUnitaire: parseFloat(req.body.prixUnitaire)
        };

        store.produits.set(record.reference, record);
        res.status(201).json(serializeProduit(record));
    } catch (error) {
        next(error);
    }
});

router.get('/produits/:reference', (req, res) => {
    const produit = store.produits.get(req.params.reference);
    if (!produit) {
        res.status(404).json({ error: 'Produit introuvable.' });
        return;
    }
    res.json(serializeProduit(produit));
});

router.put('/produits/:reference', (req, res, next) => {
    try {
        ensureProduit({
            reference: req.params.reference,
            designation: req.body.designation,
            prixUnitaire: req.body.prixUnitaire
        });

        const existing = store.produits.get(req.params.reference);
        if (!existing) {
            res.status(404).json({ error: 'Produit introuvable.' });
            return;
        }

        existing.designation = req.body.designation;
        existing.prixUnitaire = parseFloat(req.body.prixUnitaire);

        res.json(serializeProduit(existing));
    } catch (error) {
        next(error);
    }
});

router.delete('/produits/:reference', (req, res) => {
    if (!store.produits.has(req.params.reference)) {
        res.status(404).json({ error: 'Produit introuvable.' });
        return;
    }
    store.produits.delete(req.params.reference);
    res.status(204).end();
});

router.get('/factures', (_req, res) => {
    res.json(Array.from(store.factures.values()).map(serializeFacture));
});

router.post('/factures', (req, res, next) => {
    try {
        ensureFacture(req.body);

        if (store.factures.has(req.body.Numero)) {
            res.status(409).json({ error: 'Facture existe deja.' });
            return;
        }

        const record = {
            numero: req.body.Numero,
            dateEmission: req.body.DateEmission,
            clientId: req.body.Client.Identifiant,
            details: (req.body.Details || []).map((detail) => ({
                produitReference: detail.Produit.Reference,
                quantite: parseInt(detail.Quantite, 10),
                prixUnitaire: parseFloat(detail.PrixUnitaire),
                totalLigne: 0
            })),
            totalHT: 0
        };

        recalculateFacture(record);
        store.factures.set(record.numero, record);

        res.status(201).json(serializeFacture(record));
    } catch (error) {
        next(error);
    }
});

router.get('/factures/:numero', (req, res) => {
    try {
        const facture = loadFacture(req.params.numero);
        res.json(serializeFacture(facture));
    } catch (error) {
        res.status(error.status || 500).json({ error: error.message });
    }
});

router.put('/factures/:numero', (req, res, next) => {
    try {
        ensureFacture(req.body);
        const record = loadFacture(req.params.numero);

        record.numero = req.body.Numero;
        record.dateEmission = req.body.DateEmission;
        record.clientId = req.body.Client.Identifiant;
        record.details = (req.body.Details || []).map((detail) => ({
            produitReference: detail.Produit.Reference,
            quantite: parseInt(detail.Quantite, 10),
            prixUnitaire: parseFloat(detail.PrixUnitaire),
            totalLigne: 0
        }));
        recalculateFacture(record);

        if (req.body.Numero !== req.params.numero) {
            store.factures.delete(req.params.numero);
            store.factures.set(record.numero, record);
        }

        res.json(serializeFacture(record));
    } catch (error) {
        next(error);
    }
});

router.delete('/factures/:numero', (req, res) => {
    if (!store.factures.has(req.params.numero)) {
        res.status(404).json({ error: 'Facture introuvable.' });
        return;
    }
    store.factures.delete(req.params.numero);
    res.status(204).end();
});

router.get('/factures/:numero/details', (req, res) => {
    try {
        const facture = loadFacture(req.params.numero);
        res.json(facture.details.map(serializeDetail));
    } catch (error) {
        res.status(error.status || 500).json({ error: error.message });
    }
});

router.post('/factures/:numero/details', (req, res, next) => {
    try {
        ensureDetail(req.body);
        const facture = loadFacture(req.params.numero);

        const produitRef = req.body.Produit.Reference;
        const existing = facture.details.find((detail) => detail.produitReference === produitRef);
        if (existing) {
            res.status(409).json({ error: 'Detail existe deja.' });
            return;
        }

        facture.details.push({
            produitReference: produitRef,
            quantite: parseInt(req.body.Quantite, 10),
            prixUnitaire: parseFloat(req.body.PrixUnitaire),
            totalLigne: 0
        });
        recalculateFacture(facture);

        res.status(201).json(serializeDetail(facture.details[facture.details.length - 1]));
    } catch (error) {
        next(error);
    }
});

router.get('/factures/:numero/details/:reference', (req, res) => {
    try {
        const { facture, index } = loadDetail(req.params.numero, req.params.reference);
        res.json(serializeDetail(facture.details[index]));
    } catch (error) {
        res.status(error.status || 500).json({ error: error.message });
    }
});

router.put('/factures/:numero/details/:reference', (req, res, next) => {
    try {
        ensureDetail(req.body);
        const { facture, index } = loadDetail(req.params.numero, req.params.reference);

        facture.details[index] = {
            produitReference: req.body.Produit.Reference,
            quantite: parseInt(req.body.Quantite, 10),
            prixUnitaire: parseFloat(req.body.PrixUnitaire),
            totalLigne: 0
        };

        recalculateFacture(facture);
        res.json(serializeDetail(facture.details[index]));
    } catch (error) {
        next(error);
    }
});

router.delete('/factures/:numero/details/:reference', (req, res) => {
    try {
        const { facture, index } = loadDetail(req.params.numero, req.params.reference);
        facture.details.splice(index, 1);
        recalculateFacture(facture);
        res.status(204).end();
    } catch (error) {
        res.status(error.status || 500).json({ error: error.message });
    }
});

app.use(API_PREFIX, router);

app.use((err, _req, res, _next) => {
    const status = err.status || 400;
    res.status(status).json({ error: err.message || 'Erreur inattendue.' });
});

const args = process.argv.slice(2);
if (args.includes('--seed-only')) {
    seed();
    /* eslint-disable no-console */
    console.log('Jeu de donnees initial charge.');
    /* eslint-enable no-console */
    process.exit(0);
}

seed();

app.listen(PORT, HOST, () => {
    /* eslint-disable no-console */
    console.log(`API facturation disponible sur http://${HOST}:${PORT}${API_PREFIX}`);
    /* eslint-enable no-console */
});
