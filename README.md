# Folio — personal AO3 reader

Unofficial mobile-first web app. Search public AO3 works or paste a work URL, read in a clean page, or listen using the browser's speech synthesis. No AO3 login or account sync. Also supports downloaded HTML and pasted text.

## Run locally
Requires Node 20+. No dependencies to install. `npm start` serves the app at http://localhost:3000. `npm test` runs URL-validation and mocked AO3 response tests.

## Deploy
Import this repository into Vercel, select Other framework, no build command, root directory as the project root. Static files and `api/ao3.js` are served together. Alternatively run `npm start` on a Node host behind HTTPS. On iPhone open the deployed URL in Safari, tap Share > Add to Home Screen. GitHub Pages alone cannot run the AO3 API; local file mode also cannot search or import links.

## Features and limitations
- Browser search is a simplified first page of AO3 results, not a complete embedded browser. Advanced filtering and private works use AO3 itself.
- URL imports request the full public work (including when a chapter URL is supplied); no authenticated access or automatic challenge bypass. Adult confirmation is explicit. AO3 may refuse requests from hosting providers, in which case download HTML on AO3 and import locally.
- Font, theme, spacing, voices, speed, paragraph navigation, highlighting, next chapter continuation and local progress. Story content is reduced to text, not original rich formatting. Pause resumes at the current speech chunk. iOS background/lock-screen speech is not guaranteed.
- Offline app shell via service worker; saved stories use localStorage and are limited by device storage. Avoid publishing a public unrestricted service; add deployment-level access controls/rate limits if shared. The server processes user-requested public page URLs and search queries; no server library or account credentials. Hosting logs may contain requests. Respect AO3 access restrictions and authors' rights; do not redistribute works.
- Live AO3 and physical iPhone speech have not been verified. API tests use mocked responses.
