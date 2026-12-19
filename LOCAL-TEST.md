# Test the new frontend admin locally

Use Node.js 24.15 or later. Extract the ZIP, open the folder containing `package.json` in VS Code, and run these commands in the terminal:

```sh
npm ci
npm run preview:vps
```

Open **http://127.0.0.1:4200/admin/**. The browser asks for a username and password. Each local run prints its test credentials in the terminal; the default username is `lunavia-admin`, and the password is randomly generated. To choose credentials for a local test, set `LUNAVIA_ADMIN_USER` and `LUNAVIA_ADMIN_PASSWORD` in your terminal before running the preview. Neither value is stored in the browser app or the project files. In **Destinations et voyages**, add a destination in French and Arabic and save it while hidden, then add its photo and descriptions before making it visible. You can also hide, reorder, feature or delete destinations and edit their itinerary and prices. Under **Coordonnées et horaires**, change a phone number, WhatsApp number, email or hours; check the corresponding links and WhatsApp QR code on the site. Choose **Enregistrer le brouillon** to keep an unpublished draft in this browser, **Aperçu** to see it locally, or **Publier en un clic** to update the locally served site. Refresh **http://127.0.0.1:4200/** after publishing to see the result as a visitor would.

The local preview stores published changes in `.lunavia-preview/` so rebuilding the app does not erase your test content. This folder is created on first run and is not included in the ZIP or production build. You can delete it after stopping the preview to start again from the original content. The local helper listens only on `127.0.0.1`; it simulates the VPS file writes without installing Nginx. The real VPS requires HTTPS and the editor password configuration described in `README.md`.

**Use `npm run preview:vps` for this editor.** The older `npm start` command runs the original server-backed editor from a previous version of this project.
