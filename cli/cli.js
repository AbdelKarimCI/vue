#!/usr/bin/env node
import chalk from 'chalk';
import fetch from 'node-fetch';
import ora from 'ora';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

const API_ROOT = process.env.VUE_FACTURATION_API || 'http://localhost:3000/api';
const globalOptions = {
    preferJson: false
};

function formatError(error) {
    if (error && error.error) {
        return error.error;
    }
    if (error && error.message) {
        return error.message;
    }
    return String(error);
}

async function request(method, endpoint, payload) {
    const options = {
        method,
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    };

    if (payload && (method === 'POST' || method === 'PUT')) {
        options.body = JSON.stringify(payload);
    }

    const response = await fetch(`${API_ROOT}${endpoint}`, options);
    if (response.status === 204) {
        return null;
    }

    const json = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = formatError(json) || `${response.status} ${response.statusText}`;
        throw new Error(message);
    }

    return json;
}

function printResult(data) {
    if (globalOptions.preferJson) {
        console.log(JSON.stringify(data, null, 2));
        return;
    }

    if (Array.isArray(data)) {
        if (data.length === 0) {
            console.log(chalk.yellow('Aucune entree.'));
            return;
        }
        console.table(data);
        return;
    }
    if (data && typeof data === 'object') {
        console.dir(data, { depth: null, colors: true });
        return;
    }
    console.log(data);
}

async function handleClients(argv) {
    const spinner = ora('Traitement...').start();
    try {
        switch (argv.action) {
            case 'list': {
                const data = await request('GET', '/clients');
                spinner.stop();
                printResult(data);
                break;
            }
            case 'create': {
                const payload = {
                    identifiant: argv.id || `CLI-${Date.now()}`,
                    nom: argv.name,
                    email: argv.email || ''
                };
                await request('POST', '/clients', payload);
                spinner.succeed(`Client ${payload.identifiant} cree.`);
                break;
            }
            case 'update': {
                const payload = {
                    nom: argv.name,
                    email: argv.email || ''
                };
                await request('PUT', `/clients/${argv.id}`, payload);
                spinner.succeed(`Client ${argv.id} mis a jour.`);
                break;
            }
            case 'delete': {
                await request('DELETE', `/clients/${argv.id}`);
                spinner.succeed(`Client ${argv.id} supprime.`);
                break;
            }
            default:
                spinner.fail(`Action inconnue: ${argv.action}`);
        }
    } catch (error) {
        spinner.fail(formatError(error));
        process.exitCode = 1;
    }
}

async function handleProduits(argv) {
    const spinner = ora('Traitement...').start();
    try {
        switch (argv.action) {
            case 'list': {
                const data = await request('GET', '/produits');
                spinner.stop();
                printResult(data);
                break;
            }
            case 'create': {
                const payload = {
                    reference: argv.reference || `PRD-${Date.now()}`,
                    designation: argv.name,
                    prixUnitaire: parseFloat(argv.price)
                };
                await request('POST', '/produits', payload);
                spinner.succeed(`Produit ${payload.reference} cree.`);
                break;
            }
            case 'update': {
                const payload = {
                    designation: argv.name,
                    prixUnitaire: parseFloat(argv.price)
                };
                await request('PUT', `/produits/${argv.reference}`, payload);
                spinner.succeed(`Produit ${argv.reference} mis a jour.`);
                break;
            }
            case 'delete': {
                await request('DELETE', `/produits/${argv.reference}`);
                spinner.succeed(`Produit ${argv.reference} supprime.`);
                break;
            }
            default:
                spinner.fail(`Action inconnue: ${argv.action}`);
        }
    } catch (error) {
        spinner.fail(formatError(error));
        process.exitCode = 1;
    }
}

function parseDetails(details) {
    if (!details) {
        return [];
    }

    if (typeof details === 'string') {
        try {
            return JSON.parse(details);
        } catch (error) {
            throw new Error('Format de details invalide (JSON attendu).');
        }
    }

    return details;
}

async function handleFactures(argv) {
    const spinner = ora('Traitement...').start();
    try {
        switch (argv.action) {
            case 'list': {
                const data = await request('GET', '/factures');
                spinner.stop();
                printResult(data);
                break;
            }
            case 'show': {
                const data = await request('GET', `/factures/${argv.numero}`);
                spinner.stop();
                printResult(data);
                break;
            }
            case 'create': {
                const details = parseDetails(argv.details).map((detail) => ({
                    Produit: { Reference: detail.reference },
                    Quantite: detail.quantite,
                    PrixUnitaire: detail.prixUnitaire
                }));
                const payload = {
                    Numero: argv.numero || `FAC-${Date.now()}`,
                    DateEmission: argv.date || new Date().toISOString(),
                    Client: { Identifiant: argv.client },
                    Details: details
                };
                await request('POST', '/factures', payload);
                spinner.succeed(`Facture ${payload.Numero} creee.`);
                break;
            }
            case 'update': {
                const details = parseDetails(argv.details).map((detail) => ({
                    Produit: { Reference: detail.reference },
                    Quantite: detail.quantite,
                    PrixUnitaire: detail.prixUnitaire
                }));
                const payload = {
                    Numero: argv.numero,
                    DateEmission: argv.date || new Date().toISOString(),
                    Client: { Identifiant: argv.client },
                    Details: details
                };
                await request('PUT', `/factures/${argv.numero}`, payload);
                spinner.succeed(`Facture ${argv.numero} mise a jour.`);
                break;
            }
            case 'delete': {
                await request('DELETE', `/factures/${argv.numero}`);
                spinner.succeed(`Facture ${argv.numero} supprimee.`);
                break;
            }
            default:
                spinner.fail(`Action inconnue: ${argv.action}`);
        }
    } catch (error) {
        spinner.fail(formatError(error));
        process.exitCode = 1;
    }
}

async function handleDetails(argv) {
    const spinner = ora('Traitement...').start();
    const base = `/factures/${argv.numero}/details`;
    try {
        switch (argv.action) {
            case 'list': {
                const data = await request('GET', base);
                spinner.stop();
                printResult(data);
                break;
            }
            case 'add': {
                const payload = {
                    Produit: { Reference: argv.reference },
                    Quantite: argv.quantite,
                    PrixUnitaire: argv.prix
                };
                await request('POST', base, payload);
                spinner.succeed(`Detail ${argv.reference} ajoute.`);
                break;
            }
            case 'update': {
                const payload = {
                    Produit: { Reference: argv.reference },
                    Quantite: argv.quantite,
                    PrixUnitaire: argv.prix
                };
                await request('PUT', `${base}/${argv.reference}`, payload);
                spinner.succeed(`Detail ${argv.reference} mis a jour.`);
                break;
            }
            case 'delete': {
                await request('DELETE', `${base}/${argv.reference}`);
                spinner.succeed(`Detail ${argv.reference} supprime.`);
                break;
            }
            default:
                spinner.fail(`Action inconnue: ${argv.action}`);
        }
    } catch (error) {
        spinner.fail(formatError(error));
        process.exitCode = 1;
    }
}

async function handleMeta() {
    const spinner = ora('Recuperation des meta Vue 3.5...').start();
    try {
        const payload = await request('GET', '/meta');
        spinner.stop();

        if (globalOptions.preferJson) {
            printResult(payload);
            return;
        }

        console.log(chalk.cyan('Vue cible:'), payload.vueTarget || '-');
        if (Array.isArray(payload.features) && payload.features.length > 0) {
            console.log(chalk.cyan('Focus nouveautes:'));
            payload.features.forEach((feature) => {
                console.log(`  • ${feature}`);
            });
        }
        if (payload.generatedAt) {
            console.log(chalk.cyan('Meta generee:'), payload.generatedAt);
        }
        if (payload.totals) {
            console.log(chalk.cyan('Totaux exposes:'));
            console.table([payload.totals]);
        }
    } catch (error) {
        spinner.fail(formatError(error));
        process.exitCode = 1;
    }
}

async function handleStatus() {
    const spinner = ora('Verification du service...').start();
    try {
        const payload = await request('GET', '/health');
        spinner.stop();

        if (globalOptions.preferJson) {
            printResult(payload);
            return;
        }

        const status = payload.status || 'unknown';
        const statusColor = status === 'ok' ? chalk.green : chalk.yellow;
        console.log(statusColor(`Etat API: ${status.toUpperCase()}`));

        if (typeof payload.uptime === 'number' && !Number.isNaN(payload.uptime)) {
            console.log(chalk.cyan('Uptime (s):'), payload.uptime.toFixed(0));
        }

        if (payload.meta) {
            const meta = payload.meta;
            console.log(chalk.cyan('Application:'), `${meta.name} v${meta.version}`);
            if (meta.vueTarget) {
                console.log(chalk.cyan('Cible Vue:'), meta.vueTarget);
            }
            if (Array.isArray(meta.features) && meta.features.length > 0) {
                console.log(chalk.cyan('Fonctionnalites:'), meta.features.join(', '));
            }
            if (meta.totals) {
                console.log(chalk.cyan('Totaux:'));
                console.table([meta.totals]);
            }
        }
    } catch (error) {
        spinner.fail(formatError(error));
        process.exitCode = 1;
    }
}

yargs(hideBin(process.argv))
    .scriptName('facturation-cli')
    .usage('$0 <command> [options]')
    .command({
        command: 'clients <action>',
        describe: 'Gerer les clients',
        builder: (y) =>
            y
                .positional('action', {
                    describe: 'Operation a realiser',
                    choices: ['list', 'create', 'update', 'delete']
                })
                .option('id', {
                    type: 'string',
                    describe: 'Identifiant client'
                })
                .option('name', {
                    type: 'string',
                    describe: 'Nom du client'
                })
                .option('email', {
                    type: 'string',
                    describe: 'Adresse email'
                })
                .demandOption((argv) => {
                    if (['create', 'update'].includes(argv.action) && !argv.name) {
                        return 'Le nom est requis pour create/update.';
                    }
                    if (['update', 'delete'].includes(argv.action) && !argv.id) {
                        return 'L\'identifiant est requis pour update/delete.';
                    }
                    return true;
                }),
        handler: handleClients
    })
    .command({
        command: 'produits <action>',
        describe: 'Gerer les produits',
        builder: (y) =>
            y
                .positional('action', {
                    describe: 'Operation a realiser',
                    choices: ['list', 'create', 'update', 'delete']
                })
                .option('reference', {
                    type: 'string',
                    describe: 'Reference du produit'
                })
                .option('name', {
                    type: 'string',
                    describe: 'Designation'
                })
                .option('price', {
                    type: 'number',
                    describe: 'Prix unitaire'
                })
                .demandOption((argv) => {
                    if (['create', 'update'].includes(argv.action) && (!argv.name || argv.price == null)) {
                        return 'Designation et prix requis.';
                    }
                    if (['update', 'delete'].includes(argv.action) && !argv.reference) {
                        return 'Reference requise pour update/delete.';
                    }
                    return true;
                }),
        handler: handleProduits
    })
    .command({
        command: 'factures <action>',
        describe: 'Gerer les factures',
        builder: (y) =>
            y
                .positional('action', {
                    describe: 'Operation a realiser',
                    choices: ['list', 'show', 'create', 'update', 'delete']
                })
                .option('numero', {
                    type: 'string',
                    describe: 'Numero de facture'
                })
                .option('client', {
                    type: 'string',
                    describe: 'Identifiant client'
                })
                .option('date', {
                    type: 'string',
                    describe: 'Date emission ISO'
                })
                .option('details', {
                    describe: 'Liste JSON des details (reference, quantite, prixUnitaire)',
                    type: 'string'
                })
                .demandOption((argv) => {
                    if (['show', 'update', 'delete'].includes(argv.action) && !argv.numero) {
                        return 'Numero requis pour show/update/delete.';
                    }
                    if (['create', 'update'].includes(argv.action) && !argv.client) {
                        return 'Client requis pour create/update.';
                    }
                    return true;
                }),
        handler: handleFactures
    })
    .command({
        command: 'details <action>',
        describe: 'Gerer les details d\'une facture',
        builder: (y) =>
            y
                .positional('action', {
                    describe: 'Operation a realiser',
                    choices: ['list', 'add', 'update', 'delete']
                })
                .option('numero', {
                    type: 'string',
                    describe: 'Numero de facture',
                    demandOption: true
                })
                .option('reference', {
                    type: 'string',
                    describe: 'Reference produit'
                })
                .option('quantite', {
                    type: 'number',
                    describe: 'Quantite'
                })
                .option('prix', {
                    type: 'number',
                    describe: 'Prix unitaire'
                })
                .demandOption((argv) => {
                    if (['add', 'update', 'delete'].includes(argv.action) && !argv.reference) {
                        return 'Reference requise.';
                    }
                    if (['add', 'update'].includes(argv.action) && (argv.quantite == null || argv.prix == null)) {
                        return 'Quantite et prix requis pour add/update.';
                    }
                    return true;
                }),
        handler: handleDetails
    })
    .command({
        command: 'meta',
        describe: 'Afficher les meta exposees par l\'API (vueTarget, features)',
        handler: handleMeta
    })
    .command({
        command: 'status',
        describe: 'Verifier l\'etat de l\'API',
        handler: handleStatus
    })
    .option('api', {
        type: 'string',
        describe: 'URL racine de l\'API',
        default: API_ROOT,
        global: true
    })
    .option('json', {
        type: 'boolean',
        describe: 'Affiche les reponses JSON brutes',
        default: false,
        global: true
    })
    .middleware((argv) => {
        if (argv.api) {
            process.env.VUE_FACTURATION_API = argv.api;
        }
        globalOptions.preferJson = Boolean(argv.json);
    }, true)
    .demandCommand(1, 'Veuillez specifier une commande.')
    .help()
    .alias('h', 'help')
    .parse();
