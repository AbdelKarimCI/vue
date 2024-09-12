import axios from 'axios';

const desktopConfig = window.desktopConfig || {};
const apiRoot =
  desktopConfig.apiRoot ||
  window.__API_ROOT__ ||
  import.meta.env.VITE_API_ROOT ||
  'http://localhost:3000/api';

const http = axios.create({
  baseURL: apiRoot,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  },
  withCredentials: false,
  timeout: 5000
});

function unwrap(error) {
  if (!error) {
    return { message: 'Erreur inconnue.' };
  }

  if (error.response) {
    const payload = error.response.data;
    let message;
    if (typeof payload === 'string') {
      message = payload;
    } else if (payload?.error) {
      message = payload.error;
    } else if (payload?.message) {
      message = payload.message;
    }
    return {
      status: error.response.status,
      message: message || `${error.response.status} ${error.response.statusText}`
    };
  }

  if (error.request) {
    return { message: 'Impossible de joindre le serveur.' };
  }

  return { message: error.message || String(error) };
}

function getData(response) {
  return response?.data ?? response;
}

export const api = {
  getHealth() {
    return http.get('/health').then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  getMeta() {
    return http.get('/meta').then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  listClients() {
    return http.get('/clients').then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  createClient(payload) {
    return http.post('/clients', payload).then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  updateClient(identifiant, payload) {
    return http.put(`/clients/${encodeURIComponent(identifiant)}`, payload).then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  deleteClient(identifiant) {
    return http.delete(`/clients/${encodeURIComponent(identifiant)}`).catch((error) => Promise.reject(unwrap(error)));
  },
  listProduits() {
    return http.get('/produits').then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  createProduit(payload) {
    return http.post('/produits', payload).then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  updateProduit(reference, payload) {
    return http.put(`/produits/${encodeURIComponent(reference)}`, payload).then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  deleteProduit(reference) {
    return http.delete(`/produits/${encodeURIComponent(reference)}`).catch((error) => Promise.reject(unwrap(error)));
  },
  listFactures() {
    return http.get('/factures').then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  getFacture(numero) {
    return http.get(`/factures/${encodeURIComponent(numero)}`).then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  createFacture(payload) {
    return http.post('/factures', payload).then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  updateFacture(numero, payload) {
    return http.put(`/factures/${encodeURIComponent(numero)}`, payload).then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  deleteFacture(numero) {
    return http.delete(`/factures/${encodeURIComponent(numero)}`).catch((error) => Promise.reject(unwrap(error)));
  },
  listDetails(numero, options = {}) {
    return http
      .get(`/factures/${encodeURIComponent(numero)}/details`, {
        signal: options.signal
      })
      .then(getData)
      .catch((error) => Promise.reject(unwrap(error)));
  },
  createDetail(numero, payload) {
    return http.post(`/factures/${encodeURIComponent(numero)}/details`, payload).then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  updateDetail(numero, reference, payload) {
    return http.put(`/factures/${encodeURIComponent(numero)}/details/${encodeURIComponent(reference)}`, payload).then(getData).catch((error) => Promise.reject(unwrap(error)));
  },
  deleteDetail(numero, reference) {
    return http.delete(`/factures/${encodeURIComponent(numero)}/details/${encodeURIComponent(reference)}`).catch((error) => Promise.reject(unwrap(error)));
  }
};

export function formatCurrency(value) {
  if (value == null || Number.isNaN(Number(value))) {
    return '—';
  }
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(Number(value));
}

export function formatDate(value) {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

export function formatDuration(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds)) {
    return '—';
  }
  const total = Math.floor(seconds);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const parts = [];
  if (days) parts.push(`${days}j`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (secs || parts.length === 0) parts.push(`${secs}s`);
  return parts.join(' ');
}
