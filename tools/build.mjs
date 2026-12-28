// Builds the static pages of the Attenda Hospitality Group site from the page bodies below and the sourced data in tools/data.
// Run from the repository root: node tools/build.mjs. Output: the .html files at the root, sitemap.xml and robots.txt.
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://attendahospitality.com'
const EMAIL = 'info@attendahospitality.com'
const LINKEDIN = 'https://www.linkedin.com/company/attenda-hospitality/'
const UPDATED = '2026-12-28'
const IMG = JSON.parse(readFileSync(join(ROOT, 'tools/data/images.json'), 'utf8'))
const M = JSON.parse(readFileSync(join(ROOT, 'tools/data/market.json'), 'utf8'))
const S = M.sources

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const day = iso => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const n1 = v => v.toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 2 })
const r1 = v => Math.round(v * 10) / 10

/** A responsive picture: AVIF first where it exists, then WebP. */
function shot(name, alt, sizes, eager = false) {
  const m = IMG[name], big = m.widths.at(-1)
  return `<a class="zoom" href="/assets/img/${name}-${big}.webp" aria-label="${esc(alt)}: open the full-size screen">${pic(name, alt, sizes, { eager, lazyHint: !eager })}</a>`
}
function pic(name, alt, sizes, { cls = '', eager = false, lazyHint } = {}) {
  const m = IMG[name]; if (!m) throw new Error(`no image ${name}`)
  const w = m.widths, big = w.at(-1), h = Math.round(m.h * big / m.w), photo = !name.startsWith('app-')
  const set = ext => w.map(x => `/assets/img/${name}-${x}.${ext} ${x}w`).join(', ')
  const mid = w.find(x => x >= 800) ?? big
  return `<picture${cls ? ` class="${cls}"` : ''}>${photo ? `<source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">` : ''}<source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="/assets/img/${name}-${mid}.webp" width="${big}" height="${h}" alt="${esc(alt)}"${eager ? (lazyHint === false ? '' : ' fetchpriority="high"') : ' loading="lazy"'} decoding="async"></picture>`
}
const src = (k, extra = '') => { const s = S[k]; return `${esc(s.publisher)}, <a href="${s.url}">${esc(s.title)}</a>${s.published ? `, published ${day(s.published)}` : ''}${extra}. Seen ${day(s.seen)}.` }

const MARK = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path class="mark-a" fill-rule="evenodd" d="M10 59V29a22 22 0 0 1 44 0v30zM32 20a7.5 7.5 0 0 0-4.2 13.7L24.5 50h15l-3.3-16.3A7.5 7.5 0 0 0 32 20z"/><path class="mark-b" d="M5 59V29a27 27 0 0 1 54 0v30h-2.6V29a24.4 24.4 0 0 0-48.8 0v30z"/></svg>`
const ICON = {
  channels: '<path d="M8 14h32M8 24h32M8 34h20"/><rect x="4" y="6" width="40" height="36" rx="5"/><path class="accent" d="M33 31l4 4 7-8"/>',
  revenue: '<path d="M6 40h36"/><path d="M10 34V24M18 34V18M26 34V22M34 34V12"/><path class="accent" d="M9 16l9-6 8 4 12-8"/>',
  reporting: '<rect x="9" y="4" width="30" height="40" rx="4"/><path d="M15 14h18M15 21h18M15 28h10"/><path class="accent" d="M15 36h6l3-5 4 8 3-3h3"/>',
  upkeep: '<rect x="4" y="12" width="40" height="28" rx="5"/><circle cx="24" cy="26" r="8"/><path d="M16 12l3-5h10l3 5"/><path class="accent" d="M36 18h3"/>',
  guests: '<path d="M6 10h28a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H18l-8 7v-7H6a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z"/><path class="accent" d="M12 19h18M12 25h11"/><path d="M40 18h2a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-2v6l-7-6"/>',
  promo: '<path d="M24 5H40a3 3 0 0 1 3 3v16L23 44 4 25 24 5z"/><circle class="accent" cx="34" cy="14" r="3"/><path class="accent" d="M17 27l10-10"/>',
  clean: '<path d="M18 4h12v8H18z"/><path d="M16 12h16l3 8v22a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V20z"/><path class="accent" d="M38 6l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/><path d="M19 26h10"/>',
  compliance: '<path d="M24 4l17 6v12c0 11-7 18-17 22C14 40 7 33 7 22V10z"/><path class="accent" d="M16 24l6 6 11-12"/>',
}
const icon = k => `<svg class="icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON[k]}</svg>`
const THEME_BTN = `<button class="theme-toggle" type="button" data-mode="auto" aria-label="Auto theme, follows your computer. Change theme"><svg class="ic ic-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg><svg class="ic ic-light" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="ic ic-dark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 13.5A8.5 8.5 0 1 1 10.5 3a7 7 0 0 0 10.5 10.5z"/></svg><span class="tt-text">Auto</span></button>`
const MAIL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'
const mailto = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`

const NAV = [['services.html', 'Services'], ['reporting.html', 'Reporting'], ['market.html', 'Market insight'], ['index.html#contact', 'Contact']]

function layout({ file, title, description, body, ogAlt = 'Attenda Hospitality Group: short-let listing, pricing and reporting for property owners in the Middle East and the United Kingdom', noindex = false }) {
  const url = file === 'index.html' ? `${SITE}/` : `${SITE}/${file}`
  const nav = NAV.map(([href, label]) => `<a href="/${href === 'index.html#contact' ? '#contact' : href}"${href === file ? ' aria-current="page"' : ''}>${label}</a>`).join('')
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0E3B43">
<meta name="color-scheme" content="light dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Attenda Hospitality Group">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/img/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/assets/img/og-image.jpg">
<meta name="twitter:image:alt" content="${esc(ogAlt)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/marcellus-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/hanken-grotesk-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css">
<script src="/assets/js/theme-init.js"></script>
<script src="/assets/js/site.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<div class="wrap">
<a class="brand" href="/">${MARK}<span class="brand-name">Attenda Hospitality<small>Every door, attended</small></span></a>
<nav class="nav" aria-label="Main">${nav}</nav>
${THEME_BTN}
</div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
<div class="wrap">
<div class="footer-grid">
<div>
<a class="brand" href="/">${MARK}<span class="brand-name">Attenda Hospitality<small>Every door, attended</small></span></a>
<p class="soft">Short-let listing, pricing and reporting services for property owners in the Middle East and the United Kingdom.</p>
</div>
<div>
<h2>Explore</h2>
<ul><li><a href="/services.html">Services</a></li><li><a href="/reporting.html">Reporting</a></li><li><a href="/market.html">Market insight</a></li><li><a href="/#contact">Contact</a></li></ul>
</div>
<div>
<h2>Contact</h2>
<ul><li><a href="${mailto('Enquiry from the website')}">${EMAIL}</a></li><li><a href="${LINKEDIN}">Attenda on LinkedIn</a></li><li class="soft">${LOCATION}</li></ul>
</div>
</div>
<div class="footer-base">
<span>© 2026 Attenda Hospitality Group</span>
<span>No cookies, no tracking, no analytics.</span>
<span><a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a> · <a href="/credits.html">Credits</a></span>
</div>
</div>
</footer>
</body>
</html>
`
}

/* ---------- Charts (inline SVG; colours from CSS variables so they follow the theme) ---------- */
// Each chart is drawn twice: a wide version, and a narrow one laid out for phones (320 px and up). CSS shows one.
const rtop = (x, y, w, h, r = 4) => h <= 0 ? '' : `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`
const rright = (x, y, w, h, r = 4) => w <= 0 ? '' : `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`
let chartId = 0
const dual = (wide, narrow) => `<div class="viz-wide">${wide}</div><div class="viz-narrow">${narrow}</div>`
// Marks carry a tooltip on hover; they are not keyboard stops, because every value is in the table under the chart.
const datum = (value, label, inner) => `<g class="datum" data-value="${esc(value)}" data-label="${esc(label)}">${inner}</g>`
function figure({ title, sub, legend = '', svg, note = '', source, table, illus = false }) {
  return `<figure class="chart reveal">${illus ? `<p class="illus">${illus === true ? 'Illustration · invented figures' : illus}</p>` : ''}<h3>${title}</h3>${sub ? `<p class="sub">${sub}</p>` : ''}${legend}${svg}${note ? `<p class="note">${note}</p>` : ''}${source ? `<p class="source">Source: ${source}</p>` : ''}${table ? `<details><summary>Show the numbers</summary><div class="table-scroll">${table}</div></details>` : ''}</figure>`
}
const tableOf = (head, rows) => `<table><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const svgOf = (W, H, title, g, cls = '') => { const id = `c${++chartId}`; return `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}"><title id="${id}">${title}</title>${g}</svg>` }

function columns(rows, { W, H, L = 44, max, ticks, fmt, label, title }) {
  const R = 10, T = 26, B = 34, ph = H - T - B, slot = (W - L - R) / rows.length, bw = 30, y = v => T + ph - v / max * ph
  let g = ''
  for (const t of ticks) g += `<line class="${t ? 'grid-line' : 'axis'}" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${t}${t ? 'm' : ''}</text>`
  rows.forEach(([yr, v], i) => {
    const cx = L + slot * i + slot / 2, x = cx - bw / 2, last = i === rows.length - 1
    g += datum(`${fmt(v)} million`, `${yr}, ${label}`, `<path class="mark ${last ? 'm-1' : 'm-prev'}" d="${rtop(x, y(v), bw, y(0) - y(v))}"/><rect class="hit" x="${cx - slot / 2 + 4}" y="${T}" width="${slot - 8}" height="${ph}"/>`) + `<text class="val" x="${cx}" y="${y(v) - 8}" text-anchor="middle">${fmt(v)}m</text><text class="cat" x="${cx}" y="${H - B + 20}" text-anchor="middle">${yr}</text>`
  })
  return svgOf(W, H, title, g)
}
function visitorsChart() {
  const rows = M.dubaiVisitors.rows, d = M.dubai2026, title = 'International overnight visitors to Dubai: 17.15 million in 2023, 18.72 million in 2024, 19.59 million in 2025'
  const o = { max: 20, ticks: [0, 5, 10, 15, 20], fmt: n1, label: 'international overnight visitors', title }
  return figure({
    title: 'International overnight visitors to Dubai, full years', sub: 'Millions of visitors. 2025 is the latest full year published.',
    svg: dual(columns(rows, { ...o, W: 460, H: 280 }), columns(rows, { ...o, W: 300, H: 250, L: 38 })),
    note: `2026 has been a harder year. DET reported ${n1(d.value)} million international overnight visitors for ${d.period}, with October (${n1(d.october)} million) the strongest month since February (${esc(S[d.source].publisher)}).`,
    source: `Government of Dubai Media Office, citing DET: <a href="${S.dmo2025.url}">2025 results</a> (published 9 February 2026) and <a href="${S.dmo2024.url}">2024 results</a>, which give the 2023 figure (published 9 February 2025). 2026: <a href="${S.det2026.url}">Hi Dubai Focus, reporting DET</a> (25 November 2026). All seen 28 December 2026.`,
    table: tableOf(['Year', 'Visitors (million)'], [...rows.map(([yr, v]) => [yr, n1(v)]), [`${d.period}`, n1(d.value)]]),
  })
}

/** Horizontal bars. Wide: label to the left. Narrow: label above each bar, value beside it, so nothing is cut at 320 px. */
function hbarWide(rows, { unit, fmt, max, label, W, rowH, extra = () => '', title }) {
  const L = label, R = 60, T = 6, H = T + rows.length * rowH + 6, bw = 18, x = v => L + v / max * (W - L - R)
  let g = `<line class="axis" x1="${L}" x2="${L}" y1="${T - 2}" y2="${H - 4}"/>`
  rows.forEach(([name, v, ...rest], i) => {
    const yy = T + i * rowH + (rowH - bw) / 2
    g += `<text class="cat" x="${L - 10}" y="${yy + bw / 2 + 4.5}" text-anchor="end">${esc(name)}</text>` + datum(`${fmt(v)} ${unit}`, `${name}${extra(rest)}`, `<path class="mark m-1" d="${rright(L + 1, yy, x(v) - L - 1, bw)}"/><rect class="hit" x="0" y="${yy - 7}" width="${W}" height="${bw + 14}"/>`) + `<text class="val" x="${x(v) + 8}" y="${yy + bw / 2 + 4.5}">${fmt(v)}</text>`
  })
  return svgOf(W, H, title, g)
}
function hbarNarrow(rows, { unit, fmt, max, extra = () => '', title }) {
  const W = 300, R = 46, rowH = 46, bw = 14, H = rows.length * rowH + 4, x = v => v / max * (W - R)
  let g = ''
  rows.forEach(([name, v, ...rest], i) => {
    const y0 = i * rowH
    g += `<text class="cat" x="0" y="${y0 + 15}">${esc(name)}</text>` + datum(`${fmt(v)} ${unit}`, `${name}${extra(rest)}`, `<path class="mark m-1" d="${rright(0, y0 + 22, x(v), bw)}"/><rect class="hit" x="0" y="${y0}" width="${W}" height="${rowH}"/>`) + `<text class="val" x="${x(v) + 6}" y="${y0 + 33.5}">${fmt(v)}</text>`
  })
  return svgOf(W, H, title, g)
}
function regionsChart() {
  const d = M.dubaiRegions2025, o = { unit: 'million visitors', fmt: v => v.toFixed(2), max: 4.6, extra: r => `, ${r[0]} % of visitors in 2025`, title: "Dubai's international overnight visitors in 2025 by source region, in millions; Western Europe largest at 4.10 million" }
  return figure({ title: 'Where Dubai\'s visitors came from in 2025', sub: 'Millions of international overnight visitors, by region.', svg: dual(hbarWide(d.rows, { ...o, label: 210, W: 540, rowH: 32 }), hbarNarrow(d.rows, o)), note: 'Who is coming shapes the listing: languages, photos, family layouts and the holidays to plan for.', source: src(d.source), table: tableOf(['Region', 'Visitors (million)', 'Share'], d.rows.map(([n, v, s]) => [esc(n), v.toFixed(2), `${s} %`])) })
}

function hotelChart() {
  const d = M.dubaiHotels
  const parts = d.rows.map(([name, unit, a, b]) => {
    const W = 300, H = 220, T = 30, B = 32, L = 8, R = 8, max = unit === '%' ? 100 : 650, ph = H - T - B, bw = 30, y = v => T + ph - v / max * ph
    const f = v => unit === '%' ? `${v} %` : `AED ${v}`
    let g = `<line class="axis" x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}"/>`
    ;[['2024', a, 'm-prev'], ['2025', b, 'm-1']].forEach(([yr, v, c], i) => {
      const cx = W / 2 + (i ? 46 : -46), x = cx - bw / 2
      g += datum(f(v), `${name}, ${yr}`, `<path class="mark ${c}" d="${rtop(x, y(v), bw, y(0) - y(v))}"/><rect class="hit" x="${cx - 30}" y="${T}" width="60" height="${ph}"/>`) + `<text class="val" x="${cx}" y="${y(v) - 8}" text-anchor="middle">${f(v)}</text><text class="cat" x="${cx}" y="${H - 9}" text-anchor="middle">${yr}</text>`
    })
    return `<div><h4>${esc(name)}</h4>${svgOf(W, H, `${esc(name)}: ${f(a)} in 2024, ${f(b)} in 2025`, g)}</div>`
  }).join('')
  const legend = '<ul class="legend" aria-hidden="true"><li><i class="k-prev"></i>2024</li><li><i class="k-1"></i>2025</li></ul>'
  return figure({ title: 'Dubai hotels: the three numbers owners ask about', sub: 'Hotel figures, published by DET. They show the market\'s direction; they are not holiday-home results.', legend, svg: `<div class="multiples">${parts}</div>`, note: 'Each axis starts at zero; ADR and RevPAR share one scale.', source: src(d.source), table: tableOf(['Measure', '2024', '2025'], d.rows.map(([n, u, a, b]) => [esc(n), u === '%' ? `${a} %` : `AED ${a}`, u === '%' ? `${b} %` : `AED ${b}`])) })
}

function ukChart() {
  const d = M.uk2025, o = { unit: 'million visits', fmt: v => v.toFixed(1), max: 6.2, title: 'Visits to Great Britain in 2025 by country of residence: United States 5.5 million, France 3.1 million, Germany 2.8 million' }
  return figure({ title: 'Largest sources of visits to Great Britain, 2025', sub: 'Millions of visits by overseas residents.', svg: dual(hbarWide(d.gbMarkets, { ...o, label: 150, W: 520, rowH: 40 }), hbarNarrow(d.gbMarkets, o)), note: 'The ONS labels these estimates official statistics in development, and advises caution when comparing 2025 with 2024 because the 2024 estimates combine two survey methods. We therefore show 2025 on its own.', source: src(d.source), table: tableOf(['Country of residence', 'Visits to GB (million)'], d.gbMarkets.map(([n, v]) => [n, v.toFixed(1)])) })
}

/* ---------- Illustrations (invented figures, labelled) ---------- */
function priceCalendar() {
  // An invented 31-day month starting on a Monday. Levels 1 (lower) to 5 (higher).
  const lv = [2, 2, 2, 3, 4, 4, 3, 2, 2, 2, 3, 5, 5, 5, 5, 4, 3, 2, 2, 3, 4, 5, 5, 4, 2, 2, 2, 3, 4, 4, 3]
  const events = [[12, 15], [21, 23]], title = 'Illustration of a price calendar for an invented month: weekend and event nights are priced higher than quiet weekdays.'
  const grid = (cw, chh, gap, heads, fs) => {
    const L = 2, T = 26, W = L * 2 + 7 * cw + 6 * gap, H = T + 5 * (chh + gap) + 2
    let g = ''
    heads.forEach((d, i) => { g += `<text class="t-soft" x="${L + i * (cw + gap) + cw / 2}" y="16" text-anchor="middle" font-size="${fs}">${d}</text>` })
    lv.forEach((v, i) => { const c = i % 7, r = Math.floor(i / 7), x = L + c * (cw + gap), y = T + r * (chh + gap); g += `<g class="lv-${v}"><rect class="r${v}" x="${x}" y="${y}" width="${cw}" height="${chh}" rx="5"/><text x="${x + 6}" y="${y + 16}" font-size="${fs}">${i + 1}</text></g>` })
    for (const [a, b] of events) for (let k = a; k <= b; k++) { const i = k - 1, c = i % 7, r = Math.floor(i / 7), x = L + c * (cw + gap), y = T + r * (chh + gap); g += `<rect class="ev" x="${x + 1.2}" y="${y + 1.2}" width="${cw - 2.4}" height="${chh - 2.4}" rx="4"/>` }
    return svgOf(W, H, title, g, 'dg')
  }
  const key = '<p class="ramp-key" aria-hidden="true"><span>Lower price</span><i class="r1"></i><i class="r2"></i><i class="r3"></i><i class="r4"></i><i class="r5"></i><span>Higher price</span><span class="sep">·</span><i class="ev"></i><span>Event or holiday nights</span></p>'
  return figure({ illus: true, title: 'A price calendar: every night priced on its own merits', sub: 'An invented month. Weekends, an exhibition and a holiday weekend lift the price; quiet weekdays are priced to fill.', svg: dual(grid(72, 48, 6, 'Mon Tue Wed Thu Fri Sat Sun'.split(' '), 13), grid(38, 34, 4, 'M T W T F S S'.split(' '), 12)) + key, note: 'Minimum stays move with the calendar too: longer around peak nights, shorter when a gap needs filling.' })
}

function paceChart() {
  const title = "Illustration of booking pace: the share of a month's nights already booked, compared with a target curve, from 90 days before arrival to arrival."
  const draw = (W, H, L, R, fs, narrow) => {
    const T = 18, B = 40, pw = W - L - R, ph = H - T - B, x = d => L + (90 - d) / 90 * pw, y = p => T + ph - p / 100 * ph
    const target = [[90, 8], [75, 16], [60, 27], [45, 40], [30, 55], [20, 66], [10, 79], [0, 90]], actual = [[90, 10], [80, 15], [70, 22], [60, 30], [50, 37], [40, 46], [30, 58]]
    const path = pts => pts.map(([d, p], i) => `${i ? 'L' : 'M'}${x(d).toFixed(1)},${y(p).toFixed(1)}`).join('')
    let g = ''
    for (const p of [0, 25, 50, 75, 100]) g += `<line class="stroke" x1="${L}" x2="${L + pw}" y1="${y(p)}" y2="${y(p)}" opacity="${p ? .35 : 1}"/><text class="t-soft" x="${L - 6}" y="${y(p) + 4}" text-anchor="end" font-size="${fs}">${p}%</text>`
    for (const d of [90, 60, 30, 0]) g += `<text class="t-soft" x="${x(d)}" y="${H - B + 20}" text-anchor="${d === 90 ? 'start' : d === 0 ? 'end' : 'middle'}" font-size="${fs}">${d === 0 ? 'Arrival' : `${d} days`}</text>`
    g += `<path class="area-1" d="${path(actual)}L${x(30)},${y(0)}L${x(90)},${y(0)}Z"/><path class="ref" d="${path(target)}"/><path class="line-1" d="${path(actual)}"/>`
    g += `<line class="stroke" x1="${x(30)}" x2="${x(30)}" y1="${T}" y2="${y(0)}" opacity=".5"/><text class="t-soft" x="${x(30) - 6}" y="${T + 10}" text-anchor="end" font-size="${fs}">Today</text>`
    // Labels sit where no line crosses them: the target label at the end of its curve, the booked label below its point.
    g += `<circle class="dot" cx="${x(30)}" cy="${y(58)}" r="5"/><text x="${x(30) + 9}" y="${y(58) + 22}" font-size="${fs}">${narrow ? 'Booked' : 'On the books today'}</text>`
    g += narrow ? `<text x="${x(0)}" y="${y(90) - 8}" text-anchor="end" font-size="${fs}">Target</text>` : `<text x="${x(0) + 8}" y="${y(90) + 4}" font-size="${fs}">Target pace</text>`
    return svgOf(W, H, title, g, 'dg')
  }
  return figure({ illus: true, title: 'Booking pace: are we ahead or behind for the month?', sub: 'Share of the month\'s nights already booked, by days before arrival. Invented figures.', svg: dual(draw(560, 270, 46, 120, 13, false), draw(300, 240, 36, 10, 12, true)), note: 'Ahead of pace, we hold or raise prices; behind it, we look at price, minimum stay and the listing before discounting.' })
}

function channelsDiagram() {
  const ch = ['Airbnb', 'Booking.com', 'Vrbo', 'Direct bookings'], title = 'Illustration: we update Airbnb, Booking.com, Vrbo and direct bookings by hand from one master calendar for your home.'
  let g = ''
  ch.forEach((c, i) => { const y = 18 + i * 56; g += `<rect class="fill-2" x="4" y="${y}" width="150" height="42" rx="21"/><text x="79" y="${y + 26}" text-anchor="middle" font-size="15">${c}</text><path class="stroke" d="M236 140C205 140 205 ${y + 21} 160 ${y + 21}" stroke-width="1.5"/><path class="stroke" d="M166 ${y + 15}l-7 6 7 6" stroke-width="1.5"/>` })
  g += `<path class="fill-surface" d="M240 238V110a58 58 0 0 1 116 0v128z"/><path class="rule" stroke-width="2.4" d="M232 240V110a66 66 0 0 1 132 0v130"/><text class="t-head" x="298" y="150" text-anchor="middle" font-size="19">Master</text><text class="t-head" x="298" y="174" text-anchor="middle" font-size="19">calendar</text>`
  g += `<rect class="fill-2" x="410" y="118" width="146" height="94" rx="12"/><text x="483" y="158" text-anchor="middle" font-weight="600" font-size="16">Your home</text><text class="t-soft" x="483" y="182" text-anchor="middle" font-size="14">prices, rules, dates</text><path class="stroke" d="M408 165H370" stroke-width="1.5"/><path class="stroke" d="M376 159l-7 6 7 6" stroke-width="1.5"/>`
  const wide = svgOf(560, 250, title, g, 'dg')
  let n = ''
  ch.forEach((c, i) => { const x = (i % 2) * 152, y = Math.floor(i / 2) * 50; n += `<rect class="fill-2" x="${x}" y="${y}" width="146" height="40" rx="20"/><text x="${x + 73}" y="${y + 25}" text-anchor="middle" font-size="14">${c}</text>` })
  n += `<path class="stroke" d="M150 100V122" stroke-width="1.5"/><path class="stroke" d="M144 106l6-7 6 7" stroke-width="1.5"/><path class="fill-surface" d="M100 236V176a50 50 0 0 1 100 0v60z"/><path class="rule" stroke-width="2.2" d="M92 238V176a58 58 0 0 1 116 0v62"/><text class="t-head" x="150" y="196" text-anchor="middle" font-size="17">Master</text><text class="t-head" x="150" y="218" text-anchor="middle" font-size="17">calendar</text>`
  n += `<path class="stroke" d="M150 270V246" stroke-width="1.5"/><path class="stroke" d="M144 252l6-7 6 7" stroke-width="1.5"/><rect class="fill-2" x="60" y="274" width="180" height="62" rx="12"/><text x="150" y="300" text-anchor="middle" font-weight="600" font-size="15">Your home</text><text class="t-soft" x="150" y="321" text-anchor="middle" font-size="13">prices, rules, dates</text>`
  return figure({ illus: 'Illustration', title: 'Several channels, one master calendar', sub: 'We update every channel from one calendar. The channels are not linked to each other automatically: we enter each booking and update the others by hand.', svg: dual(wide, svgOf(300, 340, title, n, 'dg')) })
}

function cycleDiagram() {
  const steps = [['Recorded', 'Bookings, costs and', 'reviews, as they happen'], ['Month closes', 'Checked against', 'the channels'], ['Owner statement', 'Results, income,', 'and the months ahead'], ['Questions answered', 'By email or', 'on a call'], ['Updated', 'Prices, rules', 'and the listing']]
  const W = 560, H = 470, cx = 280, cy = 240, rr = 118
  let g = `<circle class="stroke" cx="${cx}" cy="${cy}" r="${rr}" stroke-width="1.5" stroke-dasharray="4 6"/>`
  g += `<path class="fill-2" d="M${cx - 50} ${cy + 44}V${cy - 6}a50 50 0 0 1 100 0v50z"/><text class="t-head" x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="19">Every</text><text class="t-head" x="${cx}" y="${cy + 31}" text-anchor="middle" font-size="19">month</text>`
  steps.forEach(([h, a, b], i) => {
    const ang = -Math.PI / 2 + i * 2 * Math.PI / steps.length, x = cx + rr * Math.cos(ang), y = cy + rr * Math.sin(ang), c = Math.cos(ang), sn = Math.sin(ang)
    const side = c > .3 ? 1 : c < -.3 ? -1 : 0, anchor = side > 0 ? 'start' : side < 0 ? 'end' : 'middle'
    const tx = x + side * 26, ty = sn < -.9 ? y - 66 : sn > .5 ? y + 40 : y - 18
    g += `<circle class="fill-surface" cx="${x}" cy="${y}" r="18"/><circle class="rule" cx="${x}" cy="${y}" r="18" stroke-width="2.2"/><text x="${x}" y="${y + 5.5}" text-anchor="middle" font-size="15" font-weight="600">${i + 1}</text>`
    g += `<text x="${tx}" y="${ty}" text-anchor="${anchor}" font-weight="600" font-size="16">${h}</text><text class="t-soft" x="${tx}" y="${ty + 19}" text-anchor="${anchor}" font-size="14">${a}</text><text class="t-soft" x="${tx}" y="${ty + 37}" text-anchor="${anchor}" font-size="14">${b}</text>`
  })
  const wide = svgOf(W, H, 'Illustration of the monthly reporting cycle: recorded, month closes, owner statement, questions answered, updated, and round again.', g, 'dg')
  const narrow = `<ol class="cycle-list">${steps.map(([h, a, b]) => `<li><b>${h}</b><span>${a} ${b}</span></li>`).join('')}</ol>`
  return `<figure class="diagram reveal"><p class="illus">Illustration</p>${dual(wide, narrow)}<figcaption>The monthly cycle. Nothing in your statement is typed from memory: it comes from the bookings and costs recorded through the month.</figcaption></figure>`
}

/* ---------- The 2027 calendars of demand moments ---------- */
const CAL = [
  // [month 1-12, label, when, type, sourceKey, expected]
  [1, 'Dubai Shopping Festival', 'until 17 Jan', 'event', 'dfre2027'],
  [1, 'New Year\'s Day holiday', 'Fri 1 Jan', 'holiday', 'kt2027'],
  [1, 'Hero Dubai Desert Classic (golf)', '21–24 Jan', 'event', 'dpwt'],
  [2, 'Chinese Spring Festival holiday', '5–13 Feb', 'source', 'china2027'],
  [2, 'Ramadan begins', 'about 8 Feb', 'holiday', 'ktislamic', true],
  [2, 'Saudi Founding Day', 'Mon 22 Feb', 'source', 'saudi'],
  [3, 'Eid al-Fitr holiday', '9–11 or 9–12 Mar', 'holiday', 'kt2027', true],
  [3, 'Gulfood', '15–19 Mar', 'event', 'gulfood'],
  [3, 'Easter bank holidays, England and Wales', '26 and 29 Mar', 'source', 'govuk'],
  [4, 'Spring break, most UAE schools', '5–11 Apr', 'school', 'ktschools'],
  [4, 'Dubai Esports and Games Festival', '9–25 Apr', 'event', 'dfre2027'],
  [5, 'China Labour Day holiday', '1–5 May', 'source', 'china2027'],
  [5, 'Eid in Dubai (retail festival)', '13–23 May', 'event', 'dfre2027'],
  [5, 'Arafah Day and Eid al-Adha holiday', '15–18 May', 'holiday', 'kt2027', true],
  [6, 'Hijri New Year', 'about 6 Jun', 'holiday', 'ktislamic', true],
  [7, 'Dubai Summer Surprises', '1 Jul – 29 Aug', 'event', 'dfre2027'],
  [7, 'Summer break, most UAE schools', 'from 3 Jul', 'school', 'ktschools'],
  [8, 'Prophet\'s Birthday', 'about 14 Aug', 'holiday', 'gn2027', true],
  [8, 'Summer bank holiday, England and Wales', 'Mon 30 Aug', 'source', 'govuk'],
  [8, 'Most UAE schools return', 'Mon 30 Aug', 'school', 'ktschools'],
  [9, 'Saudi National Day', 'Thu 23 Sep', 'source', 'saudi'],
  [9, 'Dubai K-Fest', '30 Sep – 10 Oct', 'event', 'dfre2027'],
  [10, 'China National Day Golden Week', '1–7 Oct', 'source', 'china2027'],
  [10, 'Dubai Home Festival', '7–24 Oct', 'event', 'dfre2027'],
  [10, 'Mid-term break, most UAE schools', '11–17 Oct', 'school', 'ktschools'],
  [10, 'Festival of Lights', '21–31 Oct', 'event', 'dfre2027'],
  [11, 'Dubai Fitness Challenge', '30 Oct – 28 Nov', 'event', 'dfre2027'],
  [11, 'DP World Tour Championship (golf)', '11–14 Nov', 'event', 'dpwt'],
  [11, 'Dubai Airshow', '15–19 Nov', 'event', 'airshow'],
  [12, 'Eid Al Etihad holiday', 'Thu 2 – Fri 3 Dec', 'holiday', 'uaeholidays'],
  [12, 'Winter break, most UAE schools', 'from 13 Dec', 'school', 'ktschools'],
  [12, 'Christmas bank holidays, England and Wales', '25 Dec; substitute days 27–28 Dec', 'source', 'govuk'],
  [12, 'New Year\'s Eve', 'Fri 31 Dec', 'event', null],
]
S.ktislamic = { publisher: 'Khaleej Times', title: 'When will UAE celebrate Ramadan, Eid Al Fitr, Eid Al Adha in 2027?', published: '2026-08-22', seen: '2026-12-28', url: 'https://www.khaleejtimes.com/uae/ramadan-eid-al-fitr-eid-al-adha-2027-likely-dates' }
S.gn2027 = { publisher: 'Gulf News', title: 'UAE public holidays 2027: full list of expected dates and long weekends', published: '2026-08-12', seen: '2026-12-28', url: 'https://gulfnews.com/living-in-uae/ask-us/uae-public-holidays-2027-1.500638729' }
const TYPE = { holiday: ['sw-holiday', 'UAE public holiday or Islamic calendar date'], event: ['sw-event', 'Event, exhibition or festival in the UAE'], source: ['sw-source', 'Holiday in a visitor market'], school: ['sw-school', 'UAE school break'] }
function calendar() {
  const months = 'January February March April May June July August September October November December'.split(' ')
  const legend = `<ul class="cal-legend">${Object.values(TYPE).map(([c, l]) => `<li><span class="sw ${c}" aria-hidden="true"></span>${l}</li>`).join('')}<li><span class="sw sw-expected" aria-hidden="true"></span>Expected date, subject to moon sighting (±1 day)</li></ul>`
  const body = months.map((m, i) => {
    const items = CAL.filter(r => r[0] === i + 1)
    return `<li class="cal-month"><h3>${m} <span>${items.length} ${items.length === 1 ? 'moment' : 'moments'}</span></h3><ul>${items.map(([, l, w, t, , ex]) => `<li class="cal-item${ex ? ' expected' : ''}"><span class="sw ${TYPE[t][0]}${ex ? ' sw-expected' : ''}" aria-hidden="true"></span><b><span class="visually-hidden">${TYPE[t][1]}: </span>${esc(l)}</b><span class="when">${esc(w)}</span></li>`).join('')}</ul></li>`
  }).join('')
  const used = [...new Set(CAL.map(r => r[4]).filter(Boolean))]
  return `<div class="reveal">${legend}<ol class="cal" aria-label="Demand moments by month, 2027">${body}</ol>
<p class="note soft small">Islamic holidays follow the moon: the UAE confirms them shortly before, and they can move by a day. A holiday that falls on the weekend (Saturday and Sunday) is not moved to a weekday under the UAE's holiday rules. School dates are those of the UAE's Ministry of Education calendar, which most schools follow; some curricula and emirates differ. Event dates can change after publication; New Year's Eve is a fixed date.</p>
<details class="small"><summary>Sources for the calendar</summary><ul>${used.map(k => `<li>${src(k)}</li>`).join('')}</ul></details></div>`
}
// England and Wales bank holidays 2027, from the GOV.UK feed (Open Government Licence).
const UKCAL = [['Fri 1 Jan', 'New Year\'s Day'], ['Fri 26 Mar', 'Good Friday'], ['Mon 29 Mar', 'Easter Monday'], ['Mon 3 May', 'Early May bank holiday'], ['Mon 31 May', 'Spring bank holiday'], ['Mon 30 Aug', 'Summer bank holiday'], ['Mon 27 Dec', 'Christmas Day (substitute day)'], ['Tue 28 Dec', 'Boxing Day (substitute day)']]
const ukCalendar = () => `<div class="reveal uk-cal"><h3>Bank holidays in England and Wales, 2027</h3><ul class="uk-days">${UKCAL.map(([d, n]) => `<li><b>${d}</b><span>${n}</span></li>`).join('')}</ul><p class="note soft small">Scotland and Northern Ireland have different bank holidays. Long weekends and school holidays are when domestic short breaks book; council school holiday dates vary.</p><p class="source">Source: ${src('govuk')}</p></div>`

/* ---------- Pages ---------- */
const LOCATION = 'Based in Dubai and Leeds · serving property owners in the Middle East and the United Kingdom'
const contact = `<section class="band" id="contact" aria-labelledby="contact-h">
<div class="wrap contact">
<div>
<p class="eyebrow">Contact</p>
<h2 id="contact-h">Tell us about your property</h2>
<p>Write to us with a few lines about your home and what you would like help with. We reply by email, and we are happy to arrange a call.</p>
<p><a class="email-link" href="${mailto('My property: enquiry from the website')}">${EMAIL}</a></p>
<p><a href="${LINKEDIN}">Attenda on LinkedIn</a></p>
<p>${LOCATION}</p>
</div>
<div class="contact-card">
<h3>Useful to include</h3>
<ol><li>Where the property is: city and area</li><li>Apartment or house, and the number of bedrooms</li><li>Whether it is listed now, and on which channels</li><li>What you want from it: income, flexibility for your own stays, or both</li></ol>
<div class="actions"><a class="btn btn-primary" href="${mailto('My property: enquiry from the website')}">${MAIL_ICON}Email us</a></div>
</div>
</div>
</section>`

const HOW_WE_WORK = `<div class="terms-block reveal">
<h3>How we work with you</h3>
<ul class="tick-list">
<li><b>An agreed fee.</b> You pay us for the work, by the hour or by the month, at a rate agreed with you before we start.</li>
<li><b>Your money stays yours.</b> Guests pay you directly, through the booking channel or, for a direct booking, in the way you choose. Attenda never collects or holds your booking revenue.</li>
<li><b>A simple start.</b> It begins with an email and a call. We then look at the home with you and agree the services and the fee.</li>
</ul>
</div>`

const SERVICES = [
  ['channels', 'Listing on the channels', 'Your home listed on Airbnb, Booking.com and Vrbo, and ready for direct bookings, all updated from one master calendar.', 'services.html#channels'],
  ['upkeep', 'Digital presence', 'Photos, descriptions, amenities, house rules and reviews kept in good order on every channel, season after season.', 'services.html#presence'],
  ['revenue', 'Pricing', 'Prices and minimum stays set night by night around seasons, events and demand.', 'services.html#pricing'],
  ['promo', 'Promotions', 'Offers on the channels, run where they win bookings that would not otherwise come, and measured afterwards.', 'services.html#promotions'],
  ['reporting', 'Tracking and monthly reporting', 'Occupancy, average nightly rate and revenue per available night, every month, in an owner statement you can check.', 'reporting.html'],
  ['guests', 'Guest messages, check-in and check-out', 'Guests answered before, during and after their stay, and arrivals and departures arranged.', 'services.html#guests'],
  ['clean', 'Cleaning and repairs arranged', 'Cleaning between stays and repairs arranged with the providers you approve, and reported to you.', 'services.html#cleaning'],
  ['compliance', 'Permits and registration', 'Help with the paperwork: registration, renewals and the rules that apply to your home, with reminders before each date.', 'services.html#permits'],
]

const home = () => layout({
  file: 'index.html', title: 'Attenda Hospitality Group · Short-let listing, pricing and reporting for property owners',
  description: 'Attenda Hospitality Group lists homes on the booking channels, sets their prices and reports to owners every month. For property owners in Dubai, the wider Middle East and the United Kingdom.',
  body: `<section class="hero" aria-labelledby="hero-h">
<div class="wrap">
<div>
<p class="eyebrow rise">Short-let listing, pricing and reporting for property owners</p>
<h1 id="hero-h" class="rise d1">Your home, listed well, priced with care and <em>reported in full.</em></h1>
<p class="lede rise d2">Attenda lists your home on the booking channels, sets its prices and reports to you every month. For owners in Dubai, the wider Middle East and the United Kingdom.</p>
<div class="actions rise d3"><a class="btn btn-primary" href="#contact">${MAIL_ICON}Talk to us about your property</a><a class="btn btn-ghost" href="/reporting.html">See how we report</a></div>
<ul class="hero-points rise d4"><li>Airbnb, Booking.com, Vrbo and direct bookings, each updated by us from one master calendar</li><li>A monthly owner statement: income, channel commission, costs and the net result before our fee</li><li>Guests pay you directly; we charge an agreed fee</li></ul>
</div>
<div class="arches rise d2">
<span class="arch-outline" aria-hidden="true"></span>
<div class="arch arch-main">${pic('dubai-marina-sunset', 'Towers of Dubai Marina at sunset', '(max-width: 900px) 72vw, 400px', { eager: true })}</div>
<div class="arch arch-small">${pic('london-front-door', 'A green front door on a brick terrace, framed by climbing roses', '(max-width: 900px) 42vw, 240px', { eager: true })}</div>
<span class="arch-tag t1">Dubai</span><span class="arch-tag t2">United Kingdom</span>
</div>
</div>
</section>

<section class="band" aria-labelledby="years-h">
<div class="wrap years reveal">
<p class="years-num" aria-hidden="true">26</p>
<div class="years-text">
<p class="eyebrow">Why Attenda</p>
<h2 id="years-h">26 years' experience in the Middle East and United Kingdom markets</h2>
<p>You pay an agreed fee for the work, and your guests pay you directly. Our interest is in your home doing well, not in holding your money.</p>
<ul class="years-markets"><li>Dubai and the UAE</li><li>The wider Middle East</li><li>United Kingdom</li></ul>
</div>
</div>
</section>

<section aria-labelledby="who-h">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Who we work with</p><h2 id="who-h">Owners who want their property to earn, without doing the daily work</h2><p>Apartments, villas, flats and houses let for short stays. You keep ownership and the final say; we do the daily work and show you the results.</p></div>
<div class="grid grid-2">
<article class="card market-card reveal">${pic('dubai-skyline-dusk', 'The Dubai skyline in silhouette against an orange sky at dusk', '(max-width: 640px) 100vw, 560px')}
<div class="body"><h3>Owners in Dubai and the UAE</h3><p>Homes let to short-stay guests under Dubai's holiday-home rules, with the permit held by the owner or the owner's licensed operator. We help with the paperwork and price around the city's exhibitions, holidays and seasons.</p>
<ul class="tick-list"><li>The holiday-home permit number on every listing</li><li>Pricing planned around Ramadan, the Eids and major exhibitions</li><li>Copy and photos for the visitors who actually come</li></ul></div></article>
<article class="card market-card reveal">${pic('leeds-canal-basin', 'Apartment buildings and moored narrowboats around a canal basin in Leeds', '(max-width: 640px) 100vw, 560px')}
<div class="body"><h3>Owners in the United Kingdom</h3><p>Flats and houses let for short stays, from Leeds to London. Before a home is listed, we go through the rules that apply to it with you.</p>
<ul class="tick-list"><li>In Leeds and the rest of England, whether your council requires planning permission, and the national register expected from March 2027</li><li>In London, the 90-night allowance; in Wales and Northern Ireland, registration and certification</li><li>Prices set around bank holidays, school holidays and local events</li></ul></div></article>
</div>
</div>
</section>

<section class="alt" aria-labelledby="services-h">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">What we do</p><h2 id="services-h">What we do for owners</h2><p>Eight services. Choose all of them, or start with the part you need most.</p></div>
<div class="grid grid-4">
${SERVICES.map(([k, t, d, href]) => `<article class="card reveal">${icon(k)}<h3>${t}</h3><p>${d}</p><a class="card-link" href="/${href}">More<span class="visually-hidden"> about ${t.toLowerCase()}</span></a></article>`).join('\n')}
</div>
${HOW_WE_WORK}
</div>
</section>

<section aria-labelledby="how-h">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">How it works</p><h2 id="how-h">From the first visit to the monthly statement</h2><p>Five stages, repeated every month once your home is live.</p></div>
<ol class="steps reveal">
<li class="step"><span class="step-num">01</span><div><h3>Enlist</h3><p>We review the home with you, agree your goals, your own dates and our fee, and gather what the listing and the permit need.</p></div></li>
<li class="step"><span class="step-num">02</span><div><h3>List</h3><p>We write the listing, plan its photographs and publish it on the channels that suit the home, updating each from one master calendar.</p></div></li>
<li class="step"><span class="step-num">03</span><div><h3>Price</h3><p>We set prices and stay rules for each night, run promotions where they help, and adjust as bookings and events move.</p></div></li>
<li class="step"><span class="step-num">04</span><div><h3>Report</h3><p>Each month you receive the owner statement: results against last year and target, income, commission, costs and what is booked ahead.</p></div></li>
<li class="step"><span class="step-num">05</span><div><h3>Update</h3><p>Photos, descriptions, prices and rules are refreshed for the season ahead, and the cycle begins again.</p></div></li>
</ol>
</div>
</section>

<section class="alt" aria-labelledby="why-h">
<div class="wrap">
<div class="feature">
<div class="reveal">
<p class="eyebrow">What you gain</p>
<h2 id="why-h">Time back, figures you can check, and a plan for the year</h2>
<ul class="tick-list">
<li><b>Time back.</b> Listings, pricing, guest messages, cleaning and repairs are arranged for you.</li>
<li><b>Clarity.</b> One monthly statement shows income by home and by channel, commission, costs and the net result before our fee, which we invoice separately.</li>
<li><b>Control.</b> You approve price bands, house rules and your own stays.</li>
<li><b>Readiness.</b> Permit renewals and the rules that apply are kept in view, with reminders.</li>
<li><b>A plan.</b> Events, holidays and seasons are priced ahead, not discovered the week before.</li>
</ul>
</div>
<div class="feature-media reveal"><div class="photo arched">${pic('keys-at-the-door', 'A hand holding a set of house keys at an open front door', '(max-width: 900px) 100vw, 540px')}</div></div>
</div>
</div>
</section>

<section aria-labelledby="report-h">
<div class="wrap">
<div class="feature flip">
<div class="reveal">
<p class="eyebrow">Owner reporting</p>
<h2 id="report-h">A statement you can read in five minutes, and check line by line</h2>
<p>Every month: occupancy, average nightly rate and revenue per available night against last year and your target; income by home and by channel; commission and costs; the net result before our fee; what is booked for the coming months; the work done and what guests said.</p>
<p>Comparisons with last year count only the nights your home was open in both years, so a blocked week never flatters or hides a result.</p>
<a class="btn btn-ghost" href="/reporting.html">See a sample statement</a>
</div>
<figure class="feature-media reveal"><div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Owner statement</span></div>${shot('app-owner-report', 'A sample monthly owner statement: results against last year and target, then income from accommodation and cleaning fees less commission and costs', '(max-width: 900px) 100vw, 560px', true)}</div><figcaption><span class="sample">Sample data</span> The company, owner, homes and figures are invented.</figcaption></figure>
</div>
</div>
</section>

<section class="alt" aria-labelledby="mkt-h">
<div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Market snapshot</p><h2 id="mkt-h">The two markets in figures</h2><p>Public figures, each with its source. More charts and the 2027 calendars are on the <a href="/market.html">market insight</a> page.</p></div>
<div class="stats">
<div class="stat reveal"><p class="stat-label">Dubai, international overnight visitors</p><p class="stat-value">19.59<small>million</small></p><p class="stat-note">In 2025, the latest full year: up 5 % on 2024.</p><p class="source">Source: ${src('dmo2025')}</p></div>
<div class="stat reveal"><p class="stat-label">Dubai hotels, average occupancy</p><p class="stat-value">80.7<small>%</small></p><p class="stat-note">In 2025 (78.2 % in 2024). Hotels, not holiday homes.</p><p class="source">Source: ${src('dmo2025')}</p></div>
<div class="stat reveal"><p class="stat-label">United Kingdom, visits by overseas residents</p><p class="stat-value">40.8<small>million</small></p><p class="stat-note">In 2025, with £29.8 billion spent.</p><p class="source">Source: ${src('ons2025')}</p></div>
</div>
<p class="after soft small reveal">2026 has been a harder year for Dubai: DET reported ${n1(M.dubai2026.value)} million international overnight visitors for January to October 2026. Our <a href="/market.html">market page</a> shows both years.</p>
</div>
</section>

${contact}`,
})

const services = () => layout({
  file: 'services.html', title: 'Services · Attenda Hospitality Group',
  description: 'Listing on the booking channels, digital presence, pricing, promotions, monthly reporting, guest messages, cleaning and repairs, and help with permits, for short-let owners in the Middle East and the UK.',
  body: `<section class="page-hero"><div class="wrap"><p class="eyebrow rise">Services</p><h1 class="rise d1">What we do for property owners</h1><p class="lede rise d2">Eight services, from the first listing to the monthly statement. Each is agreed with you, and you can start with the part you need most.</p></div></section>

<section id="channels" aria-labelledby="ch-h"><div class="wrap feature">
<div class="reveal"><p class="eyebrow">01 · Listing on the channels</p><h2 id="ch-h">Seen on the channels your guests use</h2>
<p>We create or rebuild your listings on Airbnb, Booking.com and Vrbo, and prepare the home for direct bookings. Each listing gets a clear title, an honest description, the right photos in the right order, accurate amenities and house rules, and, in Dubai, the holiday-home permit number.</p>
<ul class="tick-list"><li>One master calendar. We enter each booking and update the other channels by hand; the calendars are not linked automatically.</li><li>Channel choice based on the home, its guests and the commission each channel charges</li><li>Direct-booking enquiries answered with the same prices and rules</li></ul>
<p class="after soft small">Channel names are used only to describe where listings appear. Attenda is not affiliated with, or endorsed by, any booking platform.</p></div>
<div class="feature-media">${channelsDiagram()}</div></div></section>

<section id="presence" class="alt" aria-labelledby="pr-h"><div class="wrap feature flip">
<div class="reveal"><p class="eyebrow">02 · Digital presence</p><h2 id="pr-h">A listing that stays as good as the home</h2>
<p>Your home's presence on the channels is its shop window. We keep it accurate and fresh: photos, descriptions, amenities and rules up to date, and guest reviews answered.</p>
<ul class="tick-list"><li>Listings checked against the home: photos, title, description, amenities and rules</li><li>Seasonal updates to copy and lead photos, written for the visitors of that season</li><li>Guest reviews answered, and what they teach carried into the listing and the home</li></ul></div>
<div class="feature-media reveal"><div class="photo">${pic('living-room', 'A warm living room with a green sofa, cushions and a wide window onto trees', '(max-width: 900px) 100vw, 540px')}</div></div></div></section>

<section id="pricing" aria-labelledby="rv-h"><div class="wrap">
<div class="section-head reveal"><p class="eyebrow">03 · Pricing</p><h2 id="rv-h">Every night priced on its own merits</h2><p>The pricing discipline is called revenue management: selling each night at the best price it can achieve without leaving the home empty. We look at the whole calendar, not one booking at a time.</p></div>
<div class="grid grid-3">
<article class="card reveal"><h3>Prices by date</h3><p>Weekday, weekend and season prices, adjusted as the date approaches and bookings come in.</p></article>
<article class="card reveal"><h3>Minimum stays</h3><p>Longer stays around peak nights, shorter ones to fill gaps between bookings.</p></article>
<article class="card reveal"><h3>Events and seasons</h3><p>Exhibitions, holidays, school breaks and festivals in a calendar planned months ahead.</p></article>
<article class="card reveal"><h3>Competitor rates</h3><p>Comparable homes nearby, checked regularly and recorded, so prices are set against the market.</p></article>
<article class="card reveal"><h3>Booking pace</h3><p>How fast a month is filling, against a target, so that we act early rather than discount late.</p></article>
<article class="card reveal"><h3>Your own stays</h3><p>Dates you keep for yourself are blocked first, and never counted against the home's results.</p></article>
</div>
<div class="chart-pair">${priceCalendar()}${paceChart()}</div>
</div></section>

<section id="promotions" class="alt" aria-labelledby="po-h"><div class="wrap feature">
<div class="reveal"><p class="eyebrow">04 · Promotions</p><h2 id="po-h">Offers with a purpose</h2>
<p>Channel promotions can fill quiet weeks or long gaps, and they can also give away money for nothing. We run them where they win bookings that would not otherwise come, and measure each one afterwards by the bookings linked to it: nights, revenue and average rate.</p>
<ul class="tick-list"><li>Early-booking, last-minute and length-of-stay offers, chosen for the gap they fill</li><li>Each promotion recorded with its dates, channel and terms</li><li>Results reported, so the next offer is based on what worked</li></ul></div>
<div class="feature-media reveal"><div class="photo arched">${pic('keys-at-the-door', 'A hand holding a set of house keys at an open front door', '(max-width: 900px) 100vw, 540px')}</div></div></div></section>

<section id="reporting" aria-labelledby="rp-h"><div class="wrap feature flip">
<div class="reveal"><p class="eyebrow">05 · Tracking and monthly reporting</p><h2 id="rp-h">The numbers, every month, in plain words</h2>
<p>We track occupancy, average daily rate (ADR) and revenue per available night (RevPAR) for each home, against last year and against your target. Every month you receive an owner statement with income by home and by channel, the commission, the costs, the net result before our fee, and what is booked for the coming months.</p>
<a class="btn btn-ghost" href="/reporting.html">How our reports work</a></div>
<figure class="feature-media reveal"><div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Owner statement</span></div>${shot('app-owner-report', 'A sample owner statement with results against last year and target, and income less commission and costs', '(max-width: 900px) 100vw, 560px', true)}</div><figcaption><span class="sample">Sample data</span> The company, owner, homes and figures are invented.</figcaption></figure>
</div></section>

<section id="guests" class="alt" aria-labelledby="gu-h"><div class="wrap feature">
<div class="reveal"><p class="eyebrow">06 · Guest messages, check-in and check-out</p><h2 id="gu-h">Guests who know what to expect</h2>
<p>Guests receive clear messages before, during and after their stay: directions, check-in instructions, house rules and help when they need it. Arrivals and departures are arranged, and you hear about anything that needs your decision.</p>
<ul class="tick-list"><li>Replies to enquiries and booking requests in the hours we agree with you</li><li>Check-in and check-out arranged for each stay</li><li>Keys, access and instructions handed over in the way agreed for the home</li></ul></div>
<div class="feature-media reveal"><div class="photo">${pic('guest-bedroom', 'A made-up bedroom with crisp white bed linen and bedside lamps', '(max-width: 900px) 100vw, 540px')}</div></div></div></section>

<section id="cleaning" aria-labelledby="cl-h"><div class="wrap narrow reveal">
<p class="eyebrow">07 · Cleaning and repairs arranged</p><h2 id="cl-h">A home ready on time</h2>
<p>We arrange cleaning and linen between stays, and repairs when something breaks, with the providers you approve. Their costs appear in your statement, grouped by kind, and larger repairs wait for your approval.</p>
<ul class="tick-list"><li>Cleaning scheduled around each arrival and departure</li><li>Repairs reported to you with photos and a recommended fix</li><li>Providers chosen with you, and paid as you agree with them</li></ul>
</div></section>

<section id="permits" class="alt" aria-labelledby="co-h"><div class="wrap">
<div class="section-head reveal"><p class="eyebrow">08 · Permits and registration</p><h2 id="co-h">The paperwork done, and the rules kept in view</h2><p>Short-let rules differ by country and city, and they change. We help with the paperwork and keep the rules that apply to your home in view, with reminders before each date. We are not a law firm: for legal or tax advice, please speak to a qualified adviser.</p></div>
<div class="grid grid-2">
<article class="card reveal"><h3>Dubai</h3>
<ul class="tick-list"><li>Holiday homes in Dubai are regulated under Decree No. 41 of 2013, and owners must register their properties with Dubai's Department of Economy and Tourism (DET).</li><li>The holiday-home permit is held by the owner or by the owner's licensed operator. We help with the registration and renewals, and add the permit number to each listing.</li><li>The Tourism Dirham is collected from guests and reported to DET by the 15th of each month. Rates, and any temporary exemptions, are set by DET, so we check them with you rather than assume.</li></ul>
<p class="source">Sources: Airbnb Help Centre, <a href="https://www.airbnb.com/help/article/1522">Responsible hosting in Dubai</a>, seen 28 December 2026; Dubai Legal Portal, <a href="https://dlp.dubai.gov.ae/Legislation%20Reference/2013/Decree%20No.%20%2841%29%20of%202013.html">Decree No. 41 of 2013 regulating the leasing of holiday homes in the Emirate of Dubai</a>.</p></article>
<article class="card reveal"><h3>United Kingdom</h3>
<ul class="tick-list"><li>In Greater London, a home can be let for short stays for up to 90 nights in a calendar year without planning permission, provided the person letting it is liable for council tax on it; councils can remove this allowance in some places. Every night counts, whoever takes the booking. We count the nights booked through us; tell us about any others, and we will tell you as the limit approaches.</li><li>In Leeds and the rest of England, your council decides whether planning permission is needed; we check this with you before listing. A national registration scheme for short-term lets in England is expected to begin in March 2027.</li><li>In Wales, visitor accommodation providers must register with the Welsh Revenue Authority by 31 March 2027. In Northern Ireland, tourist accommodation needs a certificate from Tourism NI before it is offered. In Scotland, almost every short-term let needs a licence from the local council; a few types are exempt.</li><li>Councils, leases, mortgages and insurers may add their own rules. We help you list what applies before the home goes live.</li></ul>
<p class="source">Sources: <a href="https://www.legislation.gov.uk/ukpga/2015/20/section/44">Deregulation Act 2015, section 44</a>, legislation.gov.uk; GOV.UK, <a href="https://www.gov.uk/guidance/letting-out-a-self-catering-holiday-home-in-england-rules-and-regulations">Letting out a self-catering holiday home in England: rules and regulations</a>, updated 2 October 2026; Welsh Government, <a href="https://www.gov.wales/registering-visitor-accommodation-overview">Registering visitor accommodation: overview</a>, updated 4 December 2026; GOV.UK, <a href="https://www.gov.uk/tourist-accommodation-certification-northern-ireland">Tourist accommodation certification (Northern Ireland)</a>; Scottish Government, <a href="https://www.gov.scot/publications/short-term-lets/pages/licensing-scheme/">Short-term lets: regulation information</a>, updated 15 May 2026. All seen 28 December 2026.</p></article>
</div>
${HOW_WE_WORK}
</div></section>

${contact}`,
})

const reporting = () => layout({
  file: 'reporting.html', title: 'Owner reporting · Attenda Hospitality Group',
  description: 'How Attenda reports to property owners: a monthly owner statement with occupancy, ADR, RevPAR, income by home and by channel, commission, costs and the months ahead.',
  body: `<section class="page-hero"><div class="wrap"><p class="eyebrow rise">Owner reporting</p><h1 class="rise d1">You should never have to ask how your property is doing</h1><p class="lede rise d2">Every month you receive a statement that explains the results in plain words and shows the figures behind them. Here is what it contains, and how the numbers are worked out.</p></div></section>

<section aria-labelledby="cyc-h"><div class="wrap feature">
<div class="reveal"><p class="eyebrow">The monthly cycle</p><h2 id="cyc-h">Recorded through the month, reported at its end</h2>
<p>Bookings, costs and reviews are recorded as they happen. When the month closes, the figures are checked against the channels and the statement is prepared. We answer your questions, by email or on a call, and update prices, rules and the listing for the month ahead.</p>
<p class="soft">Comparisons with last year count only the nights each home was open in both years, and they say how many homes and nights that is.</p></div>
<div class="feature-media">${cycleDiagram()}</div></div></section>

<section class="alt" aria-labelledby="kpi-h"><div class="wrap">
<div class="section-head reveal"><p class="eyebrow">The three numbers</p><h2 id="kpi-h">Occupancy, ADR and RevPAR, explained once</h2><p>The hotel industry's standard measures, applied to your home. They are worked out from the nights your home was available to guests; nights you block for your own use are not counted as available.</p></div>
<div class="grid grid-3">
<article class="card reveal"><h3>Occupancy</h3><p>How much of the time the home was earning.</p><p class="formula"><b>Occupancy</b> = nights sold ÷ nights available</p></article>
<article class="card reveal"><h3>Average daily rate (ADR)</h3><p>What a sold night earned, on average.</p><p class="formula"><b>ADR</b> = accommodation revenue ÷ nights sold</p></article>
<article class="card reveal"><h3>Revenue per available night (RevPAR)</h3><p>Both together: what each available night earned.</p><p class="formula"><b>RevPAR</b> = accommodation revenue ÷ nights available = occupancy × ADR</p></article>
</div>
<div class="card reveal"><p class="illus">Worked example · invented figures</p><p>A home is available for 30 nights in a month and sells 24 of them for AED 15,600 in total. Occupancy is 24 ÷ 30 = <b>80 %</b>. ADR is AED 15,600 ÷ 24 = <b>AED 650</b>. RevPAR is AED 15,600 ÷ 30 = <b>AED 520</b>, which is also 80 % × AED 650.</p><p class="soft">Why RevPAR matters: a higher price that empties the calendar can lower it, and a full calendar at too low a price can too. We price for RevPAR and for your net result, not for occupancy alone.</p></div>
</div></section>

<section aria-labelledby="inside-h"><div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Inside the statement</p><h2 id="inside-h">What you receive every month</h2><p>The owner statement. These pictures come from the Attenda reporting app, filled with sample data: the company, owner, homes and figures are invented. The sample is in UAE dirhams. We agree the currency of your statement with you before we start.</p></div>
<div class="feature">
<div class="reveal"><h3>Results and income</h3><ul class="tick-list"><li><b>Results</b> against the same nights last year and your target</li><li><b>Income</b>: accommodation and cleaning fees, less channel commission, cleaning, utilities and supplies</li><li><b>The net result before our fee</b>, which we invoice separately</li><li><b>By home</b>, so each property's part is clear</li></ul></div>
<figure class="feature-media reveal"><div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Owner statement</span></div>${shot('app-owner-report', 'A sample owner statement with results against last year and target, income less commission and costs, and a table by home', '(max-width: 900px) 100vw, 560px')}</div><figcaption><span class="sample">Sample data</span> Invented company, owner, homes and figures.</figcaption></figure>
</div>
<div class="feature flip">
<div class="reveal"><h3>Channels and the months ahead</h3><ul class="tick-list"><li><b>By channel</b>: nights, share of revenue, commission and the rate after commission, so channel choices are made on what you keep</li><li><b>Booked so far</b> for the coming months, against last year and target, with what is new this week</li><li><b>Work done</b> and <b>what guests said</b></li></ul></div>
<figure class="feature-media reveal"><div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Owner statement</span></div>${shot('app-owner-channels', 'A sample owner statement: a table by channel with nights, share of revenue, commission and rate after commission, and a table of nights booked for the coming months', '(max-width: 900px) 100vw, 560px')}</div><figcaption><span class="sample">Sample data</span> Invented figures.</figcaption></figure>
</div>
</div></section>

<section class="alt" aria-labelledby="behind-h"><div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Behind the scenes</p><h2 id="behind-h">What we work with behind the scenes</h2><p>These are our own working screens. You receive the statement; we use these to prepare it, and they are not sent to owners.</p></div>
<div class="grid grid-3">
<figure class="reveal"><div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Dashboard</span></div>${shot('app-property-kpis', 'A sample working dashboard with tiles for occupancy, average nightly rate, revenue per available night and revenue, and a list of items needing attention', '(max-width: 960px) 100vw, 380px')}</div><figcaption><span class="sample">Sample data</span> The month at a glance, and what needs attention: a review without a reply, open nights without a price.</figcaption></figure>
<figure class="reveal"><div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Bookings</span></div>${shot('app-bookings-calendar', 'A sample booking calendar for five homes across a month, showing booked, blocked and open nights', '(max-width: 960px) 100vw, 380px')}</div><figcaption><span class="sample">Sample data</span> Every home's nights for the month: booked, blocked or open, with double bookings flagged.</figcaption></figure>
<figure class="reveal"><div class="screen"><div class="screen-bar"><i></i><i></i><i></i><span>Revenue manager report</span></div>${shot('app-channels', 'A sample internal channel breakdown across all homes: revenue share, commission and rate after commission by channel', '(max-width: 960px) 100vw, 380px')}</div><figcaption><span class="sample">Sample data</span> Channels across all homes together, for our own pricing work.</figcaption></figure>
</div>
</div></section>

${contact}`,
})

const market = () => layout({
  file: 'market.html', title: 'Market insight · Attenda Hospitality Group',
  description: 'Public, sourced figures on visitors to Dubai and the United Kingdom, Dubai hotel performance, and 2027 calendars of demand moments in the UAE and in England and Wales.',
  body: `<section class="page-hero"><div class="wrap"><p class="eyebrow rise">Market insight</p><h1 class="rise d1">The figures we plan with</h1><p class="lede rise d2">Public figures, each with its source and the date we read it. They describe the market; they are not promises about any one home.</p></div></section>

<section aria-labelledby="dxb-h"><div class="wrap">
<div class="section-head reveal"><p class="eyebrow">Dubai</p><h2 id="dxb-h">A visitor market measured in tens of millions</h2><p>Dubai's Department of Economy and Tourism (DET) publishes visitor numbers and hotel performance. DET described 2025 as Dubai's third successive record year; 2026 has been far more difficult. We show both, because plans should rest on more than one year.</p></div>
<div class="chart-pair">${visitorsChart()}${regionsChart()}</div>
<div class="reveal">${hotelChart()}</div>
</div></section>

<section class="alt" aria-labelledby="uk-h"><div class="wrap">
<div class="section-head reveal"><p class="eyebrow">United Kingdom</p><h2 id="uk-h">The United States, France and Germany made the most visits to Great Britain in 2025</h2><p>The Office for National Statistics (ONS) publishes estimates of visits to the UK by overseas residents. Domestic short breaks matter too: they follow bank holidays and school holidays.</p></div>
<div class="chart-pair">
<div class="stats stack" id="uk-stats">
<div class="stat reveal"><p class="stat-label">Visits to the UK by overseas residents</p><p class="stat-value">${M.uk2025.visits}<small>million</small></p><p class="stat-note">In 2025, of which ${M.uk2025.gbVisits} million were to Great Britain.</p><p class="source">Source: ${src('ons2025')}</p></div>
<div class="stat reveal"><p class="stat-label">Spent by those visitors</p><p class="stat-value">£${M.uk2025.spend}<small>billion</small></p><p class="stat-note">In 2025, across the UK.</p><p class="source">Source: ${src('ons2025')}</p></div>
</div>
${ukChart()}
</div>
<div class="feature uk-row">
<div class="feature-media reveal"><div class="photo">${pic('leeds-canal-basin', 'Apartment buildings and moored narrowboats around a canal basin in Leeds', '(max-width: 900px) 100vw, 540px')}</div></div>
${ukCalendar()}
</div>
</div></section>

<section aria-labelledby="cal-h"><div class="wrap">
<div class="section-head reveal"><p class="eyebrow">The UAE in 2027</p><h2 id="cal-h">A year of demand moments</h2><p>Holidays, exhibitions, festivals, school breaks and the holidays of the visitors who come. Each moment changes what a night is worth, so prices, minimum stays and listing copy are set for it well before it arrives.</p></div>
${calendar()}
</div></section>

<section class="alt" aria-labelledby="read-h"><div class="wrap narrow reveal">
<p class="eyebrow">Our reading</p>
<h2 id="read-h">What this means for an owner</h2>
<p class="soft">This is our interpretation, not a figure from the sources above.</p>
<ul class="tick-list">
<li>Plan the year around its moments. Exhibition weeks, the Eids, bank holidays and school holidays are known months ahead; the best prices for them are set early, not the week before.</li>
<li>Read last year with care. After a year like 2026, "the same month last year" is a low base, so we read it with care and set the target separately.</li>
<li>Write for the guests who come. Western Europe, the GCC, the CIS and Eastern Europe, and South Asia were Dubai's largest source regions in 2025; listing copy and photos should speak to them.</li>
<li>Hotel figures show direction, not your result. Holiday homes and hotels are measured differently; we compare your home with like-for-like figures where they exist, and say so where they do not.</li>
</ul>
</div></section>

${contact}`,
})

const doc = (file, title, description, h1, lede, body, extra = {}) => layout({ file, title, description, ...extra, body: `<section class="page-hero"><div class="wrap"><p class="eyebrow">${extra.eyebrow ?? 'Attenda Hospitality Group'}</p><h1>${h1}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</div></section><section><div class="wrap"><div class="doc">${body}</div></div></section>` })

const SCOPES = [
  ['openid, email', 'Your Google account\'s email address', 'To know which Google account is linked, and to check that it is the account the app is registered to.'],
  ['https://www.googleapis.com/auth/drive.file', 'Only the files the app itself creates in your Google Drive', 'To keep the app\'s own data in a folder named "Attenda Hospitality data": encrypted copies of the app\'s database and the files attached to it, and the small files that keep several computers in step. The app cannot see any other file in your Drive.'],
  ['https://www.googleapis.com/auth/drive.appdata', 'A hidden folder in your Google Drive that only this app can use', 'To keep the key that opens the encrypted copies, apart from the folder that can be shared, so that a new computer signed in to the same account can open the data.'],
  ['https://www.googleapis.com/auth/calendar.events', 'Events in your Google calendars', 'To add, change and remove the events for meetings you save in the app, and to show your calendar events in the app\'s planner. The app never invites anyone.'],
  ['https://www.googleapis.com/auth/calendar.calendarlist.readonly', 'The list of your calendars (read only)', 'So that you can choose which calendars the planner shows.'],
  ['https://www.googleapis.com/auth/gmail.send', 'Sending email from your account (send only)', 'To send the optional daily morning report, which is off until you turn it on, to the account\'s own address. The app cannot read, search or delete any email.'],
]
const scopeCode = s => esc(s).replace('/auth/', '/auth/<wbr>')
const privacy = () => doc('privacy.html', 'Privacy policy · Attenda Hospitality Group', 'How Attenda Hospitality Group handles personal information: this website, enquiries, owners\' and guests\' information, and the Attenda app\'s use of Google user data.', 'Privacy policy', `Last updated ${day(UPDATED)}.`, `
<p>This notice explains what personal information Attenda Hospitality Group ("Attenda", "we") collects, why, on what legal basis, who receives it, how long we keep it and what rights you have. It covers this website, enquiries you send us, the information we keep for owners and their guests, and the Attenda Hospitality app ("the app") that our team uses, including its use of Google user data.</p>
<div class="callout"><p><b>In short.</b> This website sets no cookies and has no analytics or tracking. If you write to us, we use your message to reply. We keep the records needed to serve owners and to report their guests' stays. Our data is kept on our computers and, encrypted, in our Google accounts; we run no server of our own and we never sell personal information. The people who run Attenda can open a read-only copy of the app's data, calendar events included.</p></div>

<h2 id="who">Who we are</h2>
<p>Attenda Hospitality Group provides short-let listing, pricing and reporting services to property owners. We are based in Dubai, United Arab Emirates, and Leeds, United Kingdom. For anything about your information, write to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>

<h2 id="website">This website</h2>
<ul>
<li><b>No cookies, analytics or tracking.</b> The site loads no third-party scripts, fonts, maps, videos or advertising. Every file is served from this site.</li>
<li><b>Hosting.</b> The site is hosted on GitHub Pages. Like any web server, GitHub receives technical information when your browser requests a page, such as your IP address, and may keep it in its logs for security and operation. See <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub's privacy statement</a>.</li>
<li><b>Your theme choice.</b> If you use the light or dark button, your choice is kept in your browser's local storage on your device, so that the next page opens in the same theme. It is never sent to us or anyone else; you can clear it with your browser's site data, or by setting the button back to Auto.</li>
<li><b>No forms.</b> The email links open your own email program.</li>
</ul>

<h2 id="collect">What we collect, and where it comes from</h2>
<ul>
<li><b>People who write to us:</b> your email address, your name if you give it, and what you tell us about your property.</li>
<li><b>Owners we work for:</b> contact details, the property and its permit or registration records, the terms we agree, bookings, costs, invoices and payments.</li>
<li><b>Guests of those owners:</b> the name on a booking, the dates, the channel, the amount and any review of the stay. We receive this from the owner or from the booking channel, not from the guest, and use it to arrange and report the stay.</li>
<li><b>Providers</b> we arrange cleaning and repairs with: business contact details and the work done.</li>
</ul>

<h2 id="why">Why we use it, and our legal basis</h2>
<div class="table-scroll"><table><thead><tr><th>Purpose</th><th>Legal basis</th></tr></thead><tbody>
<tr><td>Answering an enquiry and preparing a proposal</td><td>Steps you ask us to take before an agreement; or our legitimate interest in replying to people who write to us</td></tr>
<tr><td>Providing the services to an owner, including reports</td><td>Performance of our agreement with the owner</td></tr>
<tr><td>Arranging and reporting guests' stays</td><td>Legitimate interests (the owner's and ours) in running the stay and reporting it accurately</td></tr>
<tr><td>Keeping accounts and invoices</td><td>Legal obligation</td></tr>
<tr><td>Backups, security and running the business</td><td>Legitimate interests</td></tr>
</tbody></table></div>
<p>We do not use personal information for advertising, and we make no decisions about anyone by automated means alone.</p>

<h2 id="share">Who receives it</h2>
<ul>
<li><b>Google</b>, which provides our email (Google Workspace) and the storage for the app's encrypted copies, and processes this information for us under its terms.</li>
<li><b>The owner</b> of a property receives the statement about that property, including its guests' stays.</li>
<li><b>Booking channels and providers</b> receive what is needed to take a booking or carry out work.</li>
<li><b>Authorities</b>, where the law requires it, for example the registration of guests in Dubai by the permit holder.</li>
</ul>
<p>We never sell personal information.</p>

<h2 id="transfers">Where it is held</h2>
<p>We work from the United Arab Emirates and the United Kingdom, so information you send us may be read in either country, and Google may store it in other countries. We share it only as this notice describes, and on request we will tell you how it is protected when it leaves the United Kingdom.</p>

<h2 id="retention">How long we keep it</h2>
<ul>
<li>Enquiries that do not lead to work: for as long as the conversation needs, then deleted.</li>
<li>Owners' records, invoices and the guest stays they include: for as long as we work together, then for as long as accounting and tax law requires.</li>
</ul>

<h2 id="rights">Your rights</h2>
<p>You may ask for a copy of your information, and ask us to correct it, delete it, restrict its use or send it to you or someone else in a portable form. You may object to our use of it, in particular where we rely on legitimate interests. Write to <a href="mailto:${EMAIL}">${EMAIL}</a>; we will reply within one month. If you are not satisfied, you may complain to the Information Commissioner's Office (<a href="https://ico.org.uk/make-a-complaint/">ico.org.uk</a>); we would be grateful for the chance to put things right first.</p>

<h2 id="app">The Attenda app and Google user data</h2>
<p>The app is the tool Attenda's own team uses to run the service: properties, bookings, prices, reports, invoices and planning. It is installed on our team's computers; it is not offered to visitors of this website. Each team member signs in with a Google account, so that the app's data is kept in that account rather than on a server of ours.</p>

<h3>What the app asks Google for, and why</h3>
<p>Google shows each permission on its own consent screen. Calendar and email are asked for separately from Drive, so refusing them does not stop the rest of the app working.</p>
<div class="table-scroll"><table><thead><tr><th>Permission (scope)</th><th>What it gives access to</th><th>What the app uses it for</th></tr></thead><tbody>
${SCOPES.map(([s, a, b]) => `<tr><td><code>${scopeCode(s)}</code></td><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('\n')}
</tbody></table></div>

<h3>How the data is stored and protected</h3>
<ul>
<li><b>On the computer.</b> The app's working database is kept on the computer where it is installed.</li>
<li><b>In the team member's own Google Drive, encrypted.</b> Copies are encrypted on the computer before they are sent (AES-256-GCM). The key is made from a passphrase the user chooses, and is kept in the app's hidden Drive folder, apart from the data folder, so that a new computer signed in to the same account can open the data; anyone the data folder is shared with also needs the passphrase. Each copy is checked against Google's own checksum when it arrives.</li>
<li><b>Calendar events.</b> When a calendar is connected, the events the app shows (title, time, place, notes and link) are stored in the app's data, and so in its encrypted copies.</li>
<li><b>Sign-in.</b> Passwords are typed only on Google's own sign-in page and never reach the app. The app keeps Google's sign-in tokens in a file on the computer, protected by the operating system's key store where one is available.</li>
<li><b>No other servers.</b> The app sends data only to Google's own services. Attenda operates no server that receives it, and no data is sent to any analytics, advertising or AI service.</li>
</ul>

<h3>Who can see it</h3>
<ul>
<li>The team member signed in to the Google account that holds the data.</li>
<li>A supporting person, if the user chooses to share the encrypted data folder with that person's Google account. Sharing is read-only, and the passphrase is still needed to open the data.</li>
<li>The people who run Attenda. Where the data folder is shared with their account, their computer collects a read-only copy and can open it with the data passphrase. That copy is the whole of the app's data, including the calendar events described above, any private records a team member keeps in the app, and the app's usage summary. They can open all of it; team members are told so in the app. The copy never writes to the team member's data.</li>
<li>No one else, unless it is needed to investigate a security problem or the law requires it.</li>
</ul>

<h3>Use of Google user data</h3>
<p>Google user data is used to run the service as described above, including the read-only copy that the people who run Attenda can open. It is never sold, never used for advertising or to assess creditworthiness, and never transferred to anyone except as this notice describes.</p>

<h3>Your choices in the app</h3>
<ul>
<li><b>Unlink.</b> In the app, Settings, Google, "Unlink this computer" deletes the sign-in from that computer. A further calendar account can be removed in the planner.</li>
<li><b>Revoke access at any time</b> on your Google Account's <a href="https://myaccount.google.com/connections">third-party connections page</a>.</li>
<li><b>Delete the data.</b> The folder "Attenda Hospitality data" can be deleted from Google Drive like any other folder; the hidden app folder is removed by deleting the app's data under Drive's settings, "Manage apps".</li>
</ul>

<h2 id="children">Children</h2>
<p>This website and our services are intended for property owners and are not directed at children.</p>

<h2 id="changes">Changes</h2>
<p>If we change this notice, we will update it here and change the date at the top.</p>
`)

const terms = () => doc('terms.html', 'Terms of use · Attenda Hospitality Group', 'Terms of use for the Attenda Hospitality Group website.', 'Terms of use', `Last updated ${day(UPDATED)}.`, `
<p>These terms apply to your use of this website. By using it, you accept them.</p>
<h2>Information only</h2>
<p>The website describes Attenda Hospitality Group's services. It is not an offer that can be accepted, and it does not promise any particular occupancy, income or result for any property. The services and the fee are agreed with each owner before work starts.</p>
<h2>Market figures and regulations</h2>
<p>Market figures come from the public sources named beside them, as published on the dates shown. Regulatory information is a general summary, may change, and is not legal, tax or financial advice. Please check the current rules with the relevant authority or a qualified adviser before acting on them.</p>
<h2>Sample screens and illustrations</h2>
<p>Screens of the Attenda app show sample data: the company, owners, homes, guests and figures are invented. Figures marked "Illustration" are invented to explain an idea and are not results.</p>
<h2>Names of other companies</h2>
<p>Names of booking platforms and other organisations are used only to describe where listings appear or where information comes from. Attenda is not affiliated with, sponsored or endorsed by them, and their names and marks belong to their owners.</p>
<h2>Content and images</h2>
<p>The text, design and Attenda brand on this site belong to Attenda. Photographs are used under the licences listed on the <a href="/credits.html">credits page</a>; fonts are used under the SIL Open Font Licence.</p>
<h2>Links</h2>
<p>Links to other websites are provided for convenience. We are not responsible for their content or their privacy practices.</p>
<h2>Availability and liability</h2>
<p>We aim to keep the site accurate and available but cannot guarantee that it is always complete, current or uninterrupted. To the extent the law allows, we are not liable for any loss arising from reliance on the website's content.</p>
<h2>Contact</h2>
<p>Questions about these terms: <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
`)

const PHOTOS = JSON.parse(readFileSync(join(ROOT, 'tools/data/photos.json'), 'utf8'))
const credits = () => doc('credits.html', 'Credits · Attenda Hospitality Group', 'Photograph, font and data credits for the Attenda Hospitality Group website.', 'Credits', 'With thanks to the photographers and type designers whose work appears on this site.', `
<h2>Photographs</h2>
<p>All photographs are from Unsplash and are used under the <a href="https://unsplash.com/license">Unsplash License</a>, which allows free use, including commercial use, without permission. Credit is not required, but we are glad to give it. Some photographs are cropped, and small details such as a house number or a sign are softened.</p>
<div class="table-scroll"><table><thead><tr><th>Photograph</th><th>Photographer</th><th>Source</th><th>Downloaded</th></tr></thead><tbody>
${PHOTOS.map(p => `<tr><td>${esc(p.subject)}</td><td>${esc(p.photographer)}</td><td><a href="${p.url}">Unsplash</a></td><td>${day(p.downloaded)}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>App screens</h2>
<p>Screens of the Attenda reporting app were captured with its built-in sample data and sample company details. The company, owners, homes, guests and figures are invented.</p>
<h2>Fonts</h2>
<ul><li>Marcellus, by Astigmatic, under the <a href="/assets/fonts/OFL-Marcellus.txt">SIL Open Font Licence 1.1</a>.</li><li>Hanken Grotesk, by The Hanken Grotesk Project Authors, under the <a href="/assets/fonts/OFL-HankenGrotesk.txt">SIL Open Font Licence 1.1</a>.</li></ul>
<p>Both are served from this site; no font service is contacted.</p>
<h2>Data</h2>
<p>Market figures are from the Government of Dubai Media Office and Dubai's Department of Economy and Tourism, the UK Office for National Statistics, GOV.UK and the other sources named under each chart on the <a href="/market.html">market insight</a> page.</p>
`)

const notFound = () => layout({ file: '404.html', title: 'Page not found · Attenda Hospitality Group', description: 'This page does not exist.', noindex: true, body: `<section class="page-hero"><div class="wrap"><p class="eyebrow">404</p><h1>This door does not open</h1><p class="lede">The page you asked for is not here. It may have moved, or the address may be mistyped.</p><div class="actions"><a class="btn btn-primary" href="/">Go to the home page</a><a class="btn btn-ghost" href="/services.html">See our services</a></div></div></section>` })

const pages = { 'index.html': home, 'services.html': services, 'reporting.html': reporting, 'market.html': market, 'privacy.html': privacy, 'terms.html': terms, 'credits.html': credits, '404.html': notFound }
for (const [f, make] of Object.entries(pages)) writeFileSync(join(ROOT, f), make())
const listed = Object.keys(pages).filter(f => f !== '404.html')
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map(f => `  <url><loc>${f === 'index.html' ? `${SITE}/` : `${SITE}/${f}`}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log('built', Object.keys(pages).join(', '))
