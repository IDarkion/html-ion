// Tab with the HTML in an isolated <webview> (own session, no Node); reloads when the file changes
const path = require('path');
const { pathToFileURL } = require('url');
const { shell } = require('electron');
const { Emitter, CompositeDisposable, File } = require('atom');

const MARCA = '__htmlion_open__';
// Web links (target=_blank or window.open) go to the system browser instead of opening loose windows
const PUENTE = `(() => {
  if (window.__htmlion) return; window.__htmlion = 1;
  const web = (u) => { try { const x = new URL(u, location.href); return /^(https?|mailto):$/.test(x.protocol) ? x.href : null; } catch { return null; } };
  const orig = window.open;
  window.open = function (u, ...r) { const w = u && web(u); if (w) { console.debug('${MARCA}' + w); return null; } return orig.call(window, u, ...r); };
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.hasAttribute('download')) return;
    const w = web(a.getAttribute('href'));
    if (w) { e.preventDefault(); console.debug('${MARCA}' + w); }
  }, true);
})();`;

class Vista {
  constructor(ruta, pkg) {
    this.ruta = ruta;
    this.emitter = new Emitter();
    this.subs = new CompositeDisposable();

    this.element = document.createElement('div');
    this.element.className = 'htmlion';
    this.element.tabIndex = -1;

    const barra = document.createElement('div');
    barra.className = 'htmlion-barra';
    this.info = document.createElement('span');
    this.info.className = 'htmlion-info';
    this.info.textContent = 'Loading…';
    barra.appendChild(this.info);
    const esp = document.createElement('span');
    esp.className = 'htmlion-esp';
    barra.appendChild(esp);
    barra.appendChild(this.boton('icon-code', 'View Code', () => atom.workspace.open(this.ruta, { searchAllPanes: true })));
    barra.appendChild(this.boton('icon-link-external', 'Open in Browser', () => pkg.abrirFuera(this.ruta)));
    barra.appendChild(this.boton('icon-file-directory', 'Show in Folder', () => shell.showItemInFolder(this.ruta)));
    barra.appendChild(this.boton('icon-tools', 'DevTools', () => this.web.isDevToolsOpened() ? this.web.closeDevTools() : this.web.openDevTools()));
    barra.appendChild(this.boton('icon-sync', 'Reload', () => this.recargar()));
    this.element.appendChild(barra);

    // Own persistent session: no cookies or storage shared with Pulsar, but each page keeps its localStorage
    this.web = document.createElement('webview');
    this.web.className = 'htmlion-web';
    this.web.setAttribute('partition', 'persist:htmlion');
    this.url = pathToFileURL(ruta).href;
    this.t0 = Date.now();
    this.web.addEventListener('dom-ready', () => this.web.executeJavaScript(PUENTE).catch(() => {}));
    this.web.addEventListener('did-finish-load', () => this.estado());
    this.web.addEventListener('page-title-updated', () => this.estado());
    this.web.addEventListener('did-fail-load', (e) => {
      if (e.isMainFrame && e.errorCode !== -3) this.info.textContent = `Couldn't open: ${e.errorDescription || e.errorCode}`;
    });
    this.web.addEventListener('console-message', (e) => {
      if (typeof e.message === 'string' && e.message.startsWith(MARCA)) shell.openExternal(e.message.slice(MARCA.length));
    });
    // Navigating to another website from the page: stop it and open it in the browser
    this.web.addEventListener('will-navigate', (e) => {
      if (e.url && /^(https?|mailto):/i.test(e.url)) { this.web.stop(); shell.openExternal(e.url); }
    });
    this.web.src = this.url;
    this.element.appendChild(this.web);

    this.file = new File(ruta);
    this.subs.add(this.file.onDidChange(() => { clearTimeout(this._t); this._t = setTimeout(() => this.recargar(), 300); }));
  }

  boton(icono, texto, accion) {
    const b = document.createElement('button');
    b.className = `btn btn-sm icon ${icono}`;
    b.textContent = texto;
    b.addEventListener('click', accion);
    return b;
  }

  estado() {
    let t = '';
    try { t = this.web.getTitle(); } catch {}
    const seg = ((Date.now() - this.t0) / 1000).toFixed(1);
    this.info.textContent = `${t && !t.startsWith('file:') ? t : path.basename(this.ruta)} · ${seg} s`;
  }

  recargar() {
    this.t0 = Date.now();
    this.info.textContent = 'Loading…';
    try { this.web.reload(); } catch { this.web.src = this.url; }
  }

  // Pulsar pane item API ----------------------------------
  getTitle() { return path.basename(this.ruta); }
  getLongTitle() { return `${path.basename(this.ruta)} — ${path.dirname(this.ruta)}`; }
  getPath() { return this.ruta; }
  getURI() { return 'htmlion://' + this.ruta; }
  getIconName() { return 'browser'; }
  onDidChangeTitle(cb) { return this.emitter.on('did-change-title', cb); }
  onDidDestroy(cb) { return this.emitter.on('did-destroy', cb); }
  getAllowedLocations() { return ['center']; }
  serialize() { return { deserializer: 'HtmlionView', ruta: this.ruta }; }

  destroy() {
    clearTimeout(this._t);
    this.subs.dispose();
    this.element.remove();
    this.emitter.emit('did-destroy');
    this.emitter.dispose();
  }
}

module.exports = Vista;
