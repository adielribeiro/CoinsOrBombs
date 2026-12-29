const { app, BrowserWindow, protocol, net, session, Menu } = require('electron');
const { mkdirSync } = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const GAME_ORIGIN = 'coinsorbombs://game';
protocol.registerSchemesAsPrivileged([{ scheme: 'coinsorbombs', privileges: {
  standard: true, secure: true, supportFetchAPI: true, corsEnabled: true
}}]);

// Origem e diretório constantes entre versões; o localStorage é preservado.
const userData = path.join(app.getPath('appData'), 'ArchangelSoft', 'CoinsOrBombs');
mkdirSync(userData, { recursive: true });
app.setPath('userData', userData);

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 450,
    backgroundColor: '#0c1016', autoHideMenuBar: true, show: false,
    title: 'CoinsOrBombs — ArchangelSoft',
    icon: path.join(__dirname, 'game', 'assets', 'icon-512.jpg'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(GAME_ORIGIN + '/')) event.preventDefault();
  });
  win.once('ready-to-show', () => win.show());
  win.loadURL(GAME_ORIGIN + '/index.html');
}

app.whenReady().then(() => {
  const root = path.join(__dirname, 'game');
  protocol.handle('coinsorbombs', request => {
    try {
      const url = new URL(request.url);
      if (url.host !== 'game' || request.method !== 'GET') return new Response(null, { status: 403 });
      const filename = path.resolve(root, '.' + decodeURIComponent(url.pathname));
      const relative = path.relative(root, filename);
      if (relative.startsWith('..') || path.isAbsolute(relative)) return new Response(null, { status: 403 });
      return net.fetch(pathToFileURL(filename).href);
    } catch {
      return new Response(null, { status: 400 });
    }
  });
  session.defaultSession.setPermissionRequestHandler((contents, permission, callback) =>
    callback(permission === 'fullscreen' && Boolean(contents?.getURL().startsWith(GAME_ORIGIN + '/'))));
  Menu.setApplicationMenu(null);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
