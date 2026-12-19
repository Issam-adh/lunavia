# Lunavia Travel & Tourism

To test the new frontend-only `/admin` from the ZIP, follow [LOCAL-TEST.md](LOCAL-TEST.md). Use `npm run preview:vps`; the initial local login is `admin` / `admin`. The older `npm start` starts the legacy editor. On the VPS, Nginx protects `/admin/` and publication with HTTPS and a password file.

## VPS frontend editor (no application backend)

Build the static site with `npm ci` followed by `npm --ignore-scripts run build:vps`. Serve `dist/` through HTTPS with the example [Nginx configuration](deploy/nginx-lunavia.conf.example). This build includes an Angular `/admin` editor for the French and Arabic site, a text catalogue and `content/site.json`. Nginx's standard WebDAV PUT module accepts updates to files; there is no custom API, database or application server for this editor.

Prepare the VPS before the first deployment:

1. Install Nginx with `http_dav_module` (`nginx -V`), TLS certificates, and an Apache-compatible password-file utility such as `htpasswd`. Create `/var/lib/lunavia-auth/editors.htpasswd` with `htpasswd -B -c /var/lib/lunavia-auth/editors.htpasswd admin` and enter the requested temporary `admin` password for the private client preview. Make `/var/lib/lunavia-auth/` owned by the Nginx worker (`www-data` on Ubuntu), mode `0700`, and the password file mode `0600`; it must remain outside the public web root. The worker must be able to replace the file via WebDAV. Change the password in **Sécurité** in `/admin` to a unique 12-character-or-longer password before sharing the preview.
2. Copy `dist/` to `/var/www/lunavia/`, create `/var/www/lunavia/content/images/`, and allow the Nginx worker to write only `content/site.json` and `content/images/`. The parent directories must have traversal access. Restrict write access to the rest of the site.
3. Replace the domain and certificate paths in the example, install it as an Nginx site, run `nginx -t`, and reload Nginx. Use HTTPS for the editor and publication.
4. Open `/admin/`, sign in with the editor credentials, edit and preview the page, then click **Publier en un clic**. A browser prompt may request the same credentials when first writing to `/admin/publish/`. They are handled by the browser's HTTP authentication and are never placed in the site content file.

Images are limited to JPEG, PNG or WebP under 2 MB each. The editor saves its draft in IndexedDB on that device. **Télécharger une sauvegarde** exports the draft as JSON so it can be imported on another device. Publication uploads new images and then replaces `content/site.json`, which visitors fetch on each page load. Navigation links keep their fixed routes; the editor changes their order, labels and visibility. Copy changes apply wherever the same French/Arabic text pair is used. Consecutive editors are warned when the published revision changes; avoid simultaneous publishing from different devices.

Under **Destinations et voyages**, create a destination with a French and Arabic name and country, then complete its description, cover photo, optional price, and itinerary. New destinations start hidden and can be saved before their descriptions are finished; only complete destinations can be made public. Turn on **Visible sur le site** to list one, and **En vedette sur l’accueil** to feature it on the home page. You can reorder destinations, hide them temporarily, or remove one and its gallery and price references. Existing destination URLs continue to use their stable slug; a removed or hidden destination displays the site's unavailable-destination page. The admin also supports an image gallery, bilingual text, promotional prices, contact details and local draft export/import. **Actualités et événements** lets the client add and remove news, update both languages and article photos, hide expired events, and select home-page highlights. Old `content/site.json` files without a destination list keep the original five journeys until the editor publishes an updated list.

No example prices are shown by default. Add a French and Arabic price in **Tarifs et offres** to display it, or clear it to hide the amount. Offers appear only when their price is set. Under **Coordonnées et horaires**, set both phone numbers, the WhatsApp number, email and bilingual hours. The footer QR code is generated from the published WhatsApp number and opens a WhatsApp conversation. The optional second phone can be left blank. Content files published before these settings were added retain the original contact numbers and email; hours default to a prompt to contact the agency.

When deploying a new code release, preserve `content/site.json` and `content/images/`. For example, deploy application files separately and exclude those paths in your sync command. Keep a server backup of both and `/var/lib/lunavia-auth/editors.htpasswd` so you can restore a prior publication or recover a lost password. The **Sécurité** panel changes the Nginx password file with an authenticated HTTPS WebDAV PUT; there is no password in the Angular bundle. Test the password change and new login on the actual VPS before inviting the client. The Netlify deployment on `master` uses its own `build:netlify` and cannot accept WebDAV writes. The new `/admin` is for the VPS build.

## Netlify public frontend

Netlify builds the public site from `master` with `npm --ignore-scripts run build:netlify` and publishes `dist`. This build keeps the destination pages, agency contact links, and social gallery. It omits editor assets, visitor reviews, and the server-backed gallery until those services are hosted. The full local and Sites builds continue to use `npm run build`.

The complete Angular project for Lunavia’s French and Arabic travel website, including the rotating world map, private bilingual content editor and production server.

## Legacy server-backed editor (separate from the VPS editor)

Extract the ZIP. Open the folder containing `package.json` in VS Code. Use Node.js 24.15 or later in the Node 24 LTS line. In the integrated terminal run

```sh
npm ci
npm start
```

Open http://127.0.0.1:4200 for the site and http://127.0.0.1:4200/admin for the editor. At first launch the terminal displays the local test username and a random password. Sign in and change both under **Identifiant et mot de passe**. Local drafts and settings persist in `.lunavia-local/`. Each extracted copy has its own development database. The hosted site has separate credentials and storage.

## Edit and publish

Select a section and language. Search for the current wording, edit it, and select **Enregistrer le brouillon** to save privately. **Publier les textes** makes both language versions visible on the next page load. Shared phrases appear consistently wherever the same bilingual pair is used. Updates from two editor tabs are checked against the saved revision.

## Updating the client presentation

In `/admin`, select **Offres et tarifs** to change the example Tunisian-dinar prices and package descriptions. Under **Horaires de l’agence** replace the example opening hours. Update each language and publish. The notes identifying the demonstration prices can be found by searching for **démonstration** or **Exemples de forfaits**. Booking and cancellation copy is under **Informations pratiques**. Use **Instagram de l’agence** to set the verified profile address.

The **Avis, photos et vidéos des voyageurs** panel lets you moderate star ratings, show or hide a contribution, and publish an authorized JPEG, PNG, WebP, MP4 or WebM up to 12 MiB with French and Arabic captions. New reviews are private until approved. Only authorized site visitors can access the private publication, including through the downloadable QR code. The source archive includes destination photography and application code. Reviews, accounts, drafts and traveler uploads are stored separately on the running site.

## Development and private deployment

```sh
npm run check
npm test
npm run build
```

`npm start` serves the complete local application and editor. `npm run start:angular` starts Angular’s frontend development server. The production build puts the Angular routes, local media, editor templates and API in a Worker at `dist/server/index.js`. Keep the existing Sites project identity and owner-only audience. The `DB` binding uses the migrations under `drizzle/`. Set `LUNAVIA_ADMIN_USER` and the secret `LUNAVIA_ADMIN_PASSWORD` in Sites for initial provisioning. Subsequent credential changes take place in the authenticated editor. A hosted admin session also requires the private site’s authenticated identity.

The globe uses locally bundled Natural Earth coastlines and respects the existing pause, reduced-motion and off-screen controls.

## Project structure

- `src/app/store.ts`: agency contact information, French/Arabic destination content, itineraries, language and favorites.
- `src/app/pages.ts`: page behavior, filtering, routing data and inquiry preparation.
- `src/app/home.html`, `destinations.html`, `detail.html`, `contact.html`, `about.html`: page templates.
- `src/app/app.html`: shared navigation, footer and contact shortcuts.
- `src/styles.css`: responsive styling and animations, including reduced-motion support.
- `public/images/credits.json`: image sources and credits.
- `server/` and `drizzle/` contain the editor API, login and editor pages, session handling and SQL schema.

## Content and inquiries

The agency name, address, services, two phone numbers and email were taken from Lunavia's public Facebook page. Destination examples, suggested durations and sample itineraries are explicitly presented as inspiration, not bookable offers or confirmed inventory. Replace them with agency-approved packages when available.

The contact-page and footer directions links use the exact Google Maps listing supplied by the agency: https://maps.app.goo.gl/SWYfZvRjhtC3eXrCA?g_st=ac. The location URL is defined once as `agencyMaps` in `src/app/store.ts`.

The form lets visitors choose WhatsApp or email first, validates and prepares an inquiry, then offers `mailto:` and WhatsApp links. Visitors review and send from their own application. The server stores editor accounts, website copy, traveler reviews and gallery captions in D1. Approved media files use the private BUCKET binding. The local adapter keeps media in the same development data directory as the database. Visitors complete their inquiries in their own email or WhatsApp app. Form content stays in page memory; language and favorites are stored only in the visitor's local browser.

The official gold globe-and-aircraft logo was retrieved from Lunavia’s public Facebook profile photo. The original image bytes are unchanged; CSS frames its mark and wordmark into a responsive header treatment. The WhatsApp shortcut uses the agency's listed primary phone number; the agency should confirm it is WhatsApp-enabled before a public launch.

## Assets

Photos are bundled locally. Sources and creators are in `public/images/credits.json`. The original photography uses the Unsplash and Pexels licenses. The regional guide adds five photographs from Wikimedia Commons. Its credits include the creator, individual source, reuse license and conversion notes. Typefaces are Cormorant Garamond, DM Sans and Noto Sans Arabic from Google Fonts, with local font files. Font licenses are included in `public/fonts/`.

