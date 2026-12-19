# Test the new frontend admin locally

Use Node.js 24.15 or later. Extract the ZIP, open the folder containing `package.json` in VS Code, and run these commands in the terminal:

```sh
npm ci
npm run preview:vps
```

Open **http://127.0.0.1:4200/admin/**. The initial local credentials are `admin` / `admin`. Set `LUNAVIA_ADMIN_PASSWORD` before the first run if you prefer a different initial password. Use **Sécurité** in `/admin` to set a new password of at least 12 characters; the new password remains valid across preview restarts. In **Destinations et voyages**, add a destination in French and Arabic and save it while hidden, then add its photo and descriptions before making it visible. You can also hide, reorder, feature or delete destinations and edit their itinerary and prices. Under **Actualités et événements**, add, edit, hide, reorder and change article photos. Under **Coordonnées et horaires**, change a phone number, WhatsApp number, email or hours; check the corresponding links and WhatsApp QR code on the site. Choose **Enregistrer le brouillon** to keep an unpublished draft in this browser, **Aperçu** to see it locally, or **Publier en un clic** to update the locally served site. Refresh **http://127.0.0.1:4200/** after publishing to see the result as a visitor would.

The local preview stores published changes and the password hash in `.lunavia-preview/` so rebuilding the app does not erase them. This folder is created on first run and is not included in Git or the production build. You can delete it after stopping the preview to start again from the original content and initial password. The local helper listens only on `127.0.0.1`; it simulates the VPS file writes without installing Nginx. The real VPS requires HTTPS and the editor password configuration described in `README.md`.

**Use `npm run preview:vps` for this editor.** The older `npm start` command runs the original server-backed editor from a previous version of this project.
