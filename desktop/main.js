'use strict';

const fs = require('fs');
const path = require('path');
const { app, BrowserWindow } = require('electron');

const DEFAULT_API_ROOT = process.env.VUE_FACTURATION_API || 'http://localhost:3000/api';
const DIST_DIR = path.join(__dirname, '..', 'web', 'dist');
const DIST_INDEX = path.join(DIST_DIR, 'index.html');
const DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL || process.env.ELECTRON_RENDERER_URL;

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        show: false,
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            enableRemoteModule: false
        }
    });

    const hasDist = fs.existsSync(DIST_INDEX);
    if (DEV_SERVER_URL) {
        mainWindow.loadURL(DEV_SERVER_URL);
    } else if (hasDist) {
        mainWindow.loadFile(DIST_INDEX);
    } else {
        throw new Error('Aucun build front detecte. Lancez "npm run build" dans web/ avant de demarrer Electron.');
    }

    mainWindow.once('ready-to-show', () => {
        if (mainWindow) {
            mainWindow.show();
        }
    });

    mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    process.env.VUE_FACTURATION_API = DEFAULT_API_ROOT;
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
