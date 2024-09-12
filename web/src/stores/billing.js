import { computed, reactive, ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/services/api';

function upsert(list, predicate, value) {
  const index = list.findIndex(predicate);
  if (index === -1) {
    list.push(value);
  } else {
    list.splice(index, 1, value);
  }
}

function removeItem(list, predicate) {
  const index = list.findIndex(predicate);
  if (index !== -1) {
    list.splice(index, 1);
  }
}

function detailToPayload(detail) {
  return {
    Produit: detail.Produit,
    Quantite: Number(detail.Quantite),
    PrixUnitaire: Number(detail.PrixUnitaire)
  };
}

export const useBillingStore = defineStore('billing', () => {
  const clients = ref([]);
  const produits = ref([]);
  const factures = ref([]);
  const factureDetails = reactive(new Map());

  const health = ref(null);
  const meta = ref(null);
  const lastMetaFetch = ref(null);

  const loading = reactive({
    clients: false,
    produits: false,
    factures: false,
    meta: false,
    health: false
  });

  const clientOptions = computed(() =>
    clients.value.map((client) => ({
      label: `${client.Identifiant} - ${client.Nom}`,
      value: client.Identifiant
    }))
  );

  const detailTotals = computed(() => meta.value?.totals ?? {});

  async function refreshHealth() {
    loading.health = true;
    try {
      const payload = await api.getHealth();
      if (
        typeof window !== 'undefined' &&
        window.desktopConfig &&
        window.desktopConfig.versions &&
        !payload.runtime
      ) {
        payload.runtime = window.desktopConfig.versions;
      }
      health.value = payload;
      if (payload?.meta) {
        meta.value = payload.meta;
        lastMetaFetch.value = new Date().toISOString();
      }
      return payload;
    } finally {
      loading.health = false;
    }
  }

  async function refreshMeta() {
    loading.meta = true;
    try {
      meta.value = await api.getMeta();
      lastMetaFetch.value = new Date().toISOString();
      return meta.value;
    } finally {
      loading.meta = false;
    }
  }

  async function fetchClients(force = false) {
    if (!force && clients.value.length) {
      return clients.value;
    }
    loading.clients = true;
    try {
      clients.value = await api.listClients();
      clients.value.sort((a, b) => a.Identifiant.localeCompare(b.Identifiant));
      return clients.value;
    } finally {
      loading.clients = false;
    }
  }

  async function fetchProduits(force = false) {
    if (!force && produits.value.length) {
      return produits.value;
    }
    loading.produits = true;
    try {
      produits.value = await api.listProduits();
      produits.value.sort((a, b) => a.Reference.localeCompare(b.Reference));
      return produits.value;
    } finally {
      loading.produits = false;
    }
  }

  async function fetchFactures(force = false) {
    if (!force && factures.value.length) {
      return factures.value;
    }
    loading.factures = true;
    try {
      factures.value = await api.listFactures();
      factures.value.sort((a, b) => a.Numero.localeCompare(b.Numero));
      return factures.value;
    } finally {
      loading.factures = false;
    }
  }

  async function saveClient(payload) {
    if (!payload) {
      throw new Error('Payload client manquant.');
    }
    let saved;
    if (payload._isEdit) {
      saved = await api.updateClient(payload.identifiant, {
        nom: payload.nom,
        email: payload.email
      });
    } else {
      saved = await api.createClient({
        identifiant: payload.identifiant,
        nom: payload.nom,
        email: payload.email
      });
    }
    upsert(clients.value, (client) => client.Identifiant === saved.Identifiant, saved);
    clients.value.sort((a, b) => a.Identifiant.localeCompare(b.Identifiant));
    await refreshMeta();
    return saved;
  }

  async function deleteClient(identifiant) {
    await api.deleteClient(identifiant);
    removeItem(clients.value, (client) => client.Identifiant === identifiant);
    await refreshMeta();
  }

  async function saveProduit(payload) {
    if (!payload) {
      throw new Error('Payload produit manquant.');
    }
    let saved;
    if (payload._isEdit) {
      saved = await api.updateProduit(payload.reference, {
        designation: payload.designation,
        prixUnitaire: Number(payload.prixUnitaire)
      });
    } else {
      saved = await api.createProduit({
        reference: payload.reference,
        designation: payload.designation,
        prixUnitaire: Number(payload.prixUnitaire)
      });
    }
    upsert(produits.value, (produit) => produit.Reference === saved.Reference, saved);
    produits.value.sort((a, b) => a.Reference.localeCompare(b.Reference));
    await refreshMeta();
    return saved;
  }

  async function deleteProduit(reference) {
    await api.deleteProduit(reference);
    removeItem(produits.value, (produit) => produit.Reference === reference);
    await refreshMeta();
  }

  async function saveFacture(payload) {
    const body = {
      Numero: payload.numero,
      DateEmission: payload.dateEmission,
      Client: { Identifiant: payload.clientId },
      Details: (payload.details || []).map((detail) => ({
        Produit: { Reference: detail.produitReference },
        Quantite: Number(detail.quantite),
        PrixUnitaire: Number(detail.prixUnitaire)
      }))
    };

    let saved;
    if (payload._isEdit) {
      saved = await api.updateFacture(payload.originalNumero || payload.numero, body);
    } else {
      saved = await api.createFacture(body);
    }
    upsert(factures.value, (facture) => facture.Numero === saved.Numero, saved);
    factures.value.sort((a, b) => a.Numero.localeCompare(b.Numero));
    await refreshMeta();
    return saved;
  }

  async function deleteFacture(numero) {
    await api.deleteFacture(numero);
    removeItem(factures.value, (facture) => facture.Numero === numero);
    factureDetails.delete(String(numero));
    await refreshMeta();
  }

  async function fetchDetails(numero, options = {}) {
    const key = String(numero);
    const payload = await api.listDetails(key, options);
    factureDetails.set(key, payload);
    return payload;
  }

  async function saveDetail(numero, payload) {
    const normalized = detailToPayload(payload);
    if (!normalized.Produit?.Reference) {
      throw new Error('Reference produit manquante.');
    }
    if (payload._isEdit) {
      await api.updateDetail(numero, payload.Produit.Reference, normalized);
    } else {
      await api.createDetail(numero, normalized);
    }
    await fetchDetails(numero);
    await fetchFactures(true);
    await refreshMeta();
  }

  async function deleteDetail(numero, reference) {
    await api.deleteDetail(numero, reference);
    await fetchDetails(numero);
    await fetchFactures(true);
    await refreshMeta();
  }

  function getCachedDetails(numero) {
    return factureDetails.get(String(numero)) || [];
  }

  return {
    clients,
    produits,
    factures,
    health,
    meta,
    lastMetaFetch,
    loading,
    clientOptions,
    detailTotals,
    refreshHealth,
    refreshMeta,
    fetchClients,
    fetchProduits,
    fetchFactures,
    saveClient,
    deleteClient,
    saveProduit,
    deleteProduit,
    saveFacture,
    deleteFacture,
    fetchDetails,
    saveDetail,
    deleteDetail,
    getCachedDetails
  };
});
