'use strict';

const { contextBridge } = require('electron');

const API_ROOT = process.env.VUE_FACTURATION_API || 'http://localhost:3000/api';
const desktopConfig = Object.freeze({
    apiRoot: API_ROOT,
    channel: 'desktop',
    versions: {
        electron: process.versions.electron,
        chrome: process.versions.chrome,
        node: process.versions.node
    }
});

if (contextBridge && typeof contextBridge.exposeInMainWorld === 'function') {
    contextBridge.exposeInMainWorld('desktopConfig', desktopConfig);
} else {
    window.desktopConfig = desktopConfig;
}

window.addEventListener('DOMContentLoaded', () => {
    if (typeof window.__API_ROOT__ === 'undefined') {
        window.__API_ROOT__ = API_ROOT;
    }
});
