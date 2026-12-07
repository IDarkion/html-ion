// html-ion: shows .html files in a tab (isolated webview, scripts running), reloading on save
const path = require('path');
const { CompositeDisposable } = require('atom');

const EXT = new Set(['.html', '.htm']);
const ESQUEMA = /^htmlion:\/\/(.+)$/i;
const esHtml = (r) => !!r && EXT.has(path.extname(r).toLowerCase());

module.exports = {
  activate() {
    this.subs = new CompositeDisposable();
    this.subs.add(atom.workspace.addOpener((uri) => {
      if (!uri) return;
      const m = ESQUEMA.exec(uri);
      if (m) return this.crear(path.resolve(decodeURIComponent(m[1])));
      if (/^[a-z][a-z0-9+.-]+:\/\//i.test(uri) || !esHtml(uri) || !atom.config.get('html-ion.openByDefault')) return;
      return this.crear(path.resolve(uri));
    }));

    const rutaArbol = (e) => {
      const el = e.target.closest('[data-path]') || document.querySelector('.tree-view .selected [data-path]');
      return el && el.dataset.path;
    };
    this.subs.add(atom.commands.add('.tree-view', {
      'html-ion:view': (e) => { const r = rutaArbol(e); if (r) atom.workspace.open('htmlion://' + r); },
      'html-ion:open-in-browser': (e) => { const r = rutaArbol(e); if (r) this.abrirFuera(r); },
    }));
    this.subs.add(atom.commands.add('atom-text-editor', {
      'html-ion:preview': () => {
        const r = atom.workspace.getActiveTextEditor()?.getPath();
        if (!esHtml(r)) return atom.notifications.addInfo("html-ion: the active tab isn't a saved .html file.");
        atom.workspace.open('htmlion://' + r, { split: 'right', searchAllPanes: true, activatePane: false });
      },
    }));

    const arbol = [...EXT].map((x) => `.tree-view .file .name[data-name$="${x}" i]`).join(', ');
    const editor = 'atom-text-editor:not([mini])[data-grammar~="html"]';
    this.subs.add(atom.contextMenu.add({
      [arbol]: [
        { label: 'View HTML', command: 'html-ion:view' },
        { label: 'Open in Browser', command: 'html-ion:open-in-browser' },
        { type: 'separator' },
      ],
      [editor]: [{ label: 'HTML Preview', command: 'html-ion:preview' }],
    }));
  },

  async abrirFuera(r) {
    const err = await require('electron').shell.openPath(r);
    if (err) atom.notifications.addError(`Couldn't open ${path.basename(r)}`, { description: err });
  },

  crear(ruta) {
    if (!esHtml(ruta)) return;
    return new (require('./vista'))(ruta, this);
  },

  deactivate() { this.subs?.dispose(); },

  deserializarVista(estado) {
    if (estado && estado.ruta) return this.crear(estado.ruta);
  },
};
