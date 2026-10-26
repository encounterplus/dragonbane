# Hero sheet

The Dragonbane hero sheet, written in Svelte 5 over the Encounter+ sheet SDK
(`../../scripts/ep.js`, typed by `../../scripts/ep.d.ts`). Opened for a hero at
`/sheets/hero/?id=<hero-id>`, in the app and in a browser.

This folder is the sheet's own Node project. The app serves only the build, `dist/`
(`sheet.json`), so `dist/` is committed and the system needs no Node; `node_modules/` is not.

```sh
npm install        # once
npm run build      # dist/
npm run watch      # rebuilds dist/ on every change; reload the sheet to see it
npm run dev        # Vite with live reload, forwarding to the app's web server
npm run check      # svelte-check: types, including the model's from cache/schemas/hero.d.ts
```

`npm run dev` serves the sheet at `http://localhost:5173/?id=<hero-id>` and forwards the SDK,
system files, content and the API to the app's web server, `EP_SERVER` (default
`http://localhost:8080`, the beta app on this Mac); the SDK's web socket goes there directly.

- `src/lib/` — the store (`hero.ts`), labels, the `field` action that binds an input to a model
  path, `Pips`, and the rules the sheet applies (`rules.ts`, Shift Rest).
- `src/components/` — the sheet's sections.

Inputs write model paths (`data.hp.current`); displays read the view (`view.data.hp.maximum`).
The app checks every write against `schemas/hero.json`.
