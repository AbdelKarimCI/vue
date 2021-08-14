'use strict';

const electron = require('electron');
const contextBridge = electron.contextBridge;

const API_ROOT = process.env.VUE_FACTURATION_API || 'http://localhost:3000/api';

if (contextBridge && typeof contextBridge.exposeInMainWorld === 'function') {
    contextBridge.exposeInMainWorld('desktopConfig', {
        apiRoot: API_ROOT
    });
} else {
    window.desktopConfig = { apiRoot: API_ROOT };
}

window.addEventListener('DOMContentLoaded', () => {
    if (typeof window.__API_ROOT__ === 'undefined') {
        window.__API_ROOT__ = API_ROOT;
    }
});
