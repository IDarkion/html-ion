# HTMLion

A live HTML viewer for [Pulsar](https://pulsar-edit.dev). It shows self-contained `.html` pages (reports, dashboards, prototypes, single-file wikis) in a tab, with their scripts running, and reloads them every time you save.

Pages run isolated from Pulsar: their own session and no Node access, so a page's scripts can't reach your editor or run programs.

![HTMLion previewing a dashboard next to its code in Pulsar](https://raw.githubusercontent.com/IDarkion/htmlion/main/docs/screenshot.png)

Part of the Ion family, and it also works in [Ion Code](https://github.com/IDarkion/ion-code).

## Features

- **HTML Preview** from the editor (right-click, or the `htmlion:preview` command): opens the page to the right of your code.
- **View HTML** from the tree view: opens the page in its own tab.
- Reloads by itself when the file is saved.
- Bar: **View Code**, **Open in Browser**, **Show in Folder**, **DevTools** and **Reload**.
- Runs isolated: its own session (`persist:htmlion`), no access to Node or to Pulsar. Each page keeps its `localStorage` between openings.
- Web links (`http`, `https`, `mailto`) open in your system browser instead of inside Pulsar.
- `.html` files still open in the text editor by default. Turn on **Open HTML files in the viewer by default** in the package settings to send them straight to the viewer.

## Install

In Pulsar: **Settings → Install**, search for `htmlion`. Or from a terminal:

```
ppm install htmlion
```

## Commands

| Command | Where |
|---|---|
| `htmlion:preview` | HTML editor (right-click → HTML Preview) |
| `htmlion:view` | Tree view (right-click on a `.html` → View HTML) |
| `htmlion:open-in-browser` | Tree view (right-click on a `.html`) |

## Settings

| Setting | Default | What it does |
|---|---|---|
| Open HTML files in the viewer by default | Off | Opens `.html` files in the viewer instead of the text editor |

## Related

- [PDFion](https://github.com/IDarkion/pdfion): lightweight PDF viewer.
- [Ion Code](https://github.com/IDarkion/ion-code): a portable editor based on Pulsar that bundles these viewers.

## License

MIT. See [LICENSE](LICENSE).
