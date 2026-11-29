# Carlos Gutierres — Product Engineer

Design Engineer & Full-Stack Developer · São Paulo, BR

I design and build digital products end to end: interface, front end, back end and deploy.

**Live:** [jotagutierres.github.io](https://jotagutierres.github.io)

Static site with React + custom CSS. Every page is pre-rendered to HTML at build
time (English at `/`, Portuguese at `/pt/`) and hydrated in the browser.

## Stack

- HTML · CSS · React 18 (JSX in `src/`, bundled with esbuild, pre-rendered with `react-dom/server`)
- Google Fonts — Inter Tight, Instrument Serif, JetBrains Mono
- GitHub Pages serves the repo root, so generated files are committed

## Development

```
npm install
npm run build     # bundles JS, pre-renders all pages, writes sitemap.xml + robots.txt
npm run assets    # WebP covers, OG cards, favicons (run after build; needs Chrome)
npm run preview   # local server on http://localhost:8080
```

Edit components and content in `src/`, then run `npm run build` and commit the output.
Page titles and descriptions live in `src/pages.js`.

## Publishing

GitHub Pages serves the `main` branch root as-is; it does not run npm. To publish:

1. `npm run build` (and `npm run assets` if covers, OG text or icons changed)
2. Commit `src/` together with the generated files (`git add -A`, leaving out personal
   notes): `index.html`, `work/`, `pt/`, `assets/`, `sitemap.xml`, `robots.txt`, `images/`
3. Push to `main`, wait for the "pages build and deployment" run, then check the live site

## Structure

```
src/                → React components, content, i18n, page registry
scripts/            → build, assets and preview scripts
index.html, work/   → generated English pages
pt/                 → generated Portuguese pages
assets/             → generated JS bundles
styles.css          → global design tokens + sections
case-study.css      → shared styles for case pages
images/             → portrait, WebP covers, OG cards
404.html            → hand-written not-found page (noindex)
```

## Case studies

- **FordPass CRM** — connected vehicle activation in Brazil
- **FordPass®** — connected services app for Ford owners
- **Coral Brazil** — 70-year-old paint brand reimagined
- **Tele Sena** — rebuilding Brazil's iconic bond platform
- **Ranger Scroll Drive** — pandemic-era virtual test drive

## Contact

[gutierres7j@outlook.com](mailto:gutierres7j@outlook.com) · [LinkedIn](https://www.linkedin.com/in/carlosgutierres-productdesign-ux/)

© 2026 Carlos Gutierres
