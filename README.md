# attendahospitality.com

The public website of Attenda Hospitality Group: short-let listing, pricing and reporting services for property owners in the Middle East and the United Kingdom, served at https://attendahospitality.com/ (the `CNAME` file). It is a static site for GitHub Pages, with no build service, no cookies, no analytics and no third-party requests.

## Pages

| File | Page |
|---|---|
| `index.html` | Home: promise, markets, services and how we work, how it works, reporting, market snapshot, contact |
| `services.html` | The eight services, with illustrations, the rules for Dubai and the UK, and how we work with owners |
| `reporting.html` | Owner reporting: the monthly cycle, the three measures, the owner statement, and our working screens |
| `market.html` | Market insight: sourced charts, and the 2027 calendars for the UAE and for England and Wales |
| `privacy.html`, `terms.html`, `credits.html`, `404.html` | Policies, credits and the not-found page |

## Editing

The HTML pages are generated. Edit `tools/build.mjs` (page text), `tools/data/market.json` (figures and sources) or `tools/data/photos.json` (photo credits), then run:

```sh
node tools/build.mjs
```

It rewrites the pages, `sitemap.xml` and `robots.txt`. Styles are in `assets/css/site.css`; the only scripts are `assets/js/theme-init.js` (applies a saved light or dark choice before the page paints) and `assets/js/site.js` (theme button, reveals, chart tooltips). Each chart is drawn twice, a wide version and a narrow one for phones; CSS shows one.

Every figure on the market page must have a row in `tools/data/market.json` with its publisher, page, date published and date seen. `SOURCES.md` lists the source of every fact the site states; `credits.md` lists every image with its photographer, page and licence.

## Images

Photographs are from Unsplash under the Unsplash License, cropped and encoded as AVIF and WebP in several widths. The `app-*` images are screens of the Attenda app with sample data only. `assets/img/og-image.jpg` (1200 × 630) is rendered from `tools/og/og.html`.

## Security

Each page sets a Content Security Policy that allows only this site's own files (`default-src 'self'`, no inline scripts or styles, `connect-src 'self'`, `form-action 'none'`).
