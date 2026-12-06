# Test the new frontend admin locally

Use Node.js 24.15 or later. Extract this ZIP, open its `lunavia-travel` folder in VS Code, and run these commands in the terminal:

```sh
npm ci
npm run preview:vps
```

Open **http://127.0.0.1:4200/admin/**. This is the new frontend editor. It has no password on the local loopback preview. You can change an image, a trip gallery, a price, the menu and French or Arabic text. Choose **Enregistrer le brouillon** to keep an unpublished draft in this browser, **Aperçu** to see it locally, or **Publier en un clic** to update the locally served site. Refresh **http://127.0.0.1:4200/** after publishing to see the result as a visitor would.

The local preview stores published changes in `.lunavia-preview/` so rebuilding the app does not erase your test content. This folder is created on first run and is not included in the ZIP or production build. You can delete it after stopping the preview to start again from the original content. The local helper listens only on `127.0.0.1`; it simulates the VPS file writes without installing Nginx. The real VPS requires HTTPS and the editor password configuration described in `README.md`.

**Use `npm run preview:vps` for this editor.** The older `npm start` command runs the original server-backed editor from a previous version of this project.
