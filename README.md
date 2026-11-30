# Goldy Optics — website

Public site + admin panel for Goldy Optics (Hurghada). React + Vite, built to static files.

- Public site: `/` (six languages: ar, en, ru, de, cs, pl; Arabic default, RTL)
- Admin panel: `/admin/` (front-end demo, no backend yet — see "Next steps")
- PWA: `manifest.webmanifest` + `sw.js` (installable, offline shell)
- Preview build: `noindex` meta on every page and `robots.txt` disallows all crawling until real content is approved.

## Content lives in two files

- `src/data/products.json` — products, prices, stock, per-language names/descriptions
- `src/data/site.json` — store name, WhatsApp number, phone, address, hours, maps link, services

Both are read only through `src/lib/store.ts`. When the admin backend exists, replace the bodies of
`getProducts()` and `getSite()` with `fetch()` calls that return the same shapes; nothing else changes.
Product photos are keyed in `src/photos.ts` (swap keys for uploaded photo URLs later).

## Build and deploy

```bash
npm install
npm run build      # writes dist/
```

Deployed with GitHub Pages: `main` holds this source, `gh-pages` holds the built `dist/`.

## Placeholders to replace before launch

- Store logo (icon is a temporary "G" mark)
- Real product photos and prices (`src/data/products.json`, `src/photos/`)
- WhatsApp number (`201000000000` placeholder in `src/data/site.json`)
- Phone, address, Google Maps pin, opening hours
- Native-speaker review of ru/de/cs/pl copy

## Next steps for the admin panel

`/admin/` is a working front-end demo (login screen, products, six-language editor, settings) with state in
the browser only. To make it real: add a small API (Cloudflare Worker + D1, or any host) that reads/writes
the two JSON shapes above, protect it with a login, and point `store.ts` + the admin save/publish actions at it.
