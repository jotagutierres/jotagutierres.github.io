// Builds the static site: client bundles in /assets, pre-rendered HTML for every page in
// English (/) and Portuguese (/pt/), sitemap.xml and robots.txt.
// Usage: npm run build   (run `npm run assets` first when images or OG cards change)
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PAGES, LOCALES, SITE_URL, localePath } from "../src/pages.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(ROOT, ".cache");
const LINKEDIN = "https://www.linkedin.com/in/carlosgutierres-productdesign-ux/";
const GITHUB = "https://github.com/jotagutierres";
// Google Search Console "HTML tag" verification: paste only the content value here and rebuild.
const GOOGLE_SITE_VERIFICATION = "";

const today = new Date().toISOString().slice(0, 10);
const define = { "process.env.NODE_ENV": '"production"' };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fileHash = (file) => createHash("sha256").update(readFileSync(join(ROOT, file))).digest("hex").slice(0, 8);
const url = (path) => SITE_URL + path;

/* ---------- client bundles ---------- */
rmSync(join(ROOT, "assets"), { recursive: true, force: true });
const client = await build({
  absWorkingDir: ROOT,
  entryPoints: { home: "src/entries/home.jsx", case: "src/entries/case.jsx", fordcase: "src/entries/fordcase.jsx" },
  outdir: "assets",
  entryNames: "[name]-[hash]",
  chunkNames: "chunk-[hash]",
  bundle: true, splitting: true, format: "esm", minify: true, target: "es2020",
  jsx: "automatic", define, metafile: true, legalComments: "none", logLevel: "warning",
});

const entries = {};
for (const [out, meta] of Object.entries(client.metafile.outputs)) {
  if (!meta.entryPoint) continue;
  const name = meta.entryPoint.split("/").pop().replace(/\.jsx$/, "");
  entries[name] = { src: "/" + out, preload: meta.imports.filter((i) => i.kind === "import-statement").map((i) => "/" + i.path) };
}

/* ---------- server render ---------- */
await build({
  absWorkingDir: ROOT, entryPoints: ["src/server.jsx"], outfile: ".cache/server.mjs",
  bundle: true, packages: "external", platform: "node", format: "esm", jsx: "automatic", define, logLevel: "warning",
});
process.env.NODE_ENV = "production";
const { render } = await import(pathToFileURL(join(CACHE, "server.mjs")).href + "?t=" + Date.now());

/* ---------- structured data ---------- */
const PERSON_ID = url("/#person");
const WEBSITE_ID = url("/#website");

const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Carlos Gutierres",
  alternateName: "jotagutierres",
  jobTitle: "Product Engineer",
  description: "Product engineer in São Paulo: design engineer and full-stack developer who designs and builds digital products end to end.",
  url: url("/"),
  image: url("/images/carlos.jpg"),
  email: "mailto:gutierres7j@outlook.com",
  address: { "@type": "PostalAddress", addressLocality: "São Paulo", addressRegion: "SP", addressCountry: "BR" },
  worksFor: { "@type": "Organization", name: "VML Brazil" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Sorocaba" },
  knowsAbout: ["Product design", "Design engineering", "React", "Full-stack development", "AI agents"],
  knowsLanguage: ["pt-BR", "en", "es", "fr"],
  sameAs: [LINKEDIN, GITHUB],
};

const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: url("/"),
  name: "Carlos Gutierres",
  alternateName: ["jotagutierres", "Carlos Gutierres — Product Engineer"],
  inLanguage: ["en", "pt-BR"],
  publisher: { "@id": PERSON_ID },
};

function gitDate(file, first) {
  try {
    const out = execSync(`git log ${first ? "--diff-filter=A " : "-1 "}--format=%cs -- "${file}"`, { cwd: ROOT, encoding: "utf8" }).trim().split("\n");
    return (first ? out[out.length - 1] : out[0]) || today;
  } catch { return today; }
}

function jsonLd(id, page, locale) {
  const pageUrl = url(localePath(page.path, locale));
  const lang = locale === "pt" ? "pt-BR" : "en";
  const graph = [person, website];
  if (id === "home") {
    graph.push({
      "@type": "ProfilePage",
      "@id": pageUrl + "#webpage",
      url: pageUrl,
      name: page.title[locale],
      description: page.description[locale],
      inLanguage: lang,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
      dateModified: today,
    });
  } else {
    const home = url(localePath("/", locale));
    graph.push({
      "@type": "Article",
      "@id": pageUrl + "#article",
      headline: page.title[locale].replace(/ — Carlos Gutierres$/, ""),
      description: page.description[locale],
      image: url(ogImage(id, locale)),
      inLanguage: lang,
      url: pageUrl,
      mainEntityOfPage: pageUrl,
      isPartOf: { "@id": WEBSITE_ID },
      author: { "@id": PERSON_ID },
      publisher: { "@id": PERSON_ID },
      about: { "@type": "Organization", name: page.client },
      datePublished: gitDate(`work/${id}.html`, true),
      dateModified: today,
    }, {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Carlos Gutierres", item: home },
        { "@type": "ListItem", position: 2, name: locale === "pt" ? "Projetos" : "Work", item: home + "#work" },
        { "@type": "ListItem", position: 3, name: page.name, item: pageUrl },
      ],
    });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

/* One OG card for the home page (its h1 is English in both locales); one per locale for cases. */
function ogImage(id, locale) {
  return id === "home" ? "/images/og/home.jpg" : `/images/og/${id}-${locale}.jpg`;
}

/* Picks the visitor's language before first paint: legacy ?lang= links, then a saved EN/PT
   choice, then a Portuguese browser on its first visit. Crawlers have none of these. */
function languageScript(locale, alternate) {
  return `(function(L,A){document.documentElement.classList.add("js");var k="carlos-portfolio-language",v=function(x){return x==="en"||x==="pt"},q=new URLSearchParams(location.search).get("lang"),s=null;try{s=localStorage.getItem(k);if(v(q))localStorage.setItem(k,q)}catch(e){}var w=v(q)?q:v(s)?s:L==="en"&&/^pt/i.test(navigator.language||"")?"pt":L;if(w!==L)location.replace(A+location.hash);else if(q!==null)history.replaceState(history.state,"",location.pathname+location.hash)})(${JSON.stringify(locale)},${JSON.stringify(alternate)});`;
}

/* ---------- pages ---------- */
const css = { styles: fileHash("styles.css"), cases: fileHash("case-study.css") };

function pageHtml(id, page, locale) {
  const other = locale === "pt" ? "en" : "pt";
  const enUrl = url(localePath(page.path, "en"));
  const ptUrl = url(localePath(page.path, "pt"));
  const canonical = locale === "pt" ? ptUrl : enUrl;
  const entry = entries[page.entry];
  const og = url(ogImage(id, locale));
  const ogAlt = id === "home" ? "Carlos Gutierres — Product engineer + design engineer & full-stack dev." : page.title[locale].replace(/ — Carlos Gutierres$/, "") + " · Carlos Gutierres";
  const verification = GOOGLE_SITE_VERIFICATION
    ? `<meta name="google-site-verification" content="${esc(GOOGLE_SITE_VERIFICATION)}" />`
    : `<!-- Google Search Console verification: set GOOGLE_SITE_VERIFICATION in scripts/build.mjs -->`;

  return `<!doctype html>
<html lang="${locale === "pt" ? "pt-BR" : "en"}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(page.title[locale])}</title>
<meta name="description" content="${esc(page.description[locale])}" />
<meta name="author" content="Carlos Gutierres" />
<meta name="robots" content="index, follow, max-image-preview:large" />
${id === "home" ? verification + "\n" : ""}<link rel="canonical" href="${canonical}" />
<link rel="alternate" hreflang="en" href="${enUrl}" />
<link rel="alternate" hreflang="pt-BR" href="${ptUrl}" />
<link rel="alternate" hreflang="x-default" href="${enUrl}" />
<meta property="og:type" content="${id === "home" ? "profile" : "article"}" />
<meta property="og:site_name" content="Carlos Gutierres" />
<meta property="og:locale" content="${locale === "pt" ? "pt_BR" : "en_US"}" />
<meta property="og:locale:alternate" content="${other === "pt" ? "pt_BR" : "en_US"}" />
<meta property="og:url" content="${canonical}" />
<meta property="og:title" content="${esc(page.title[locale])}" />
<meta property="og:description" content="${esc(page.description[locale])}" />
<meta property="og:image" content="${og}" />
<meta property="og:image:type" content="image/jpeg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(ogAlt)}" />
${id === "home" ? `<meta property="profile:first_name" content="Carlos" />\n<meta property="profile:last_name" content="Gutierres" />\n<meta property="profile:username" content="jotagutierres" />\n` : ""}<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(page.title[locale])}" />
<meta name="twitter:description" content="${esc(page.description[locale])}" />
<meta name="twitter:image" content="${og}" />
<meta name="twitter:image:alt" content="${esc(ogAlt)}" />
<meta name="theme-color" content="#0d0d0d" />
<link rel="icon" href="/favicon.ico" sizes="48x48" />
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<script>${languageScript(locale, localePath(page.path, other))}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css?v=${css.styles}" />
${id === "home" ? "" : `<link rel="stylesheet" href="/case-study.css?v=${css.cases}" />\n`}${entry.preload.map((p) => `<link rel="modulepreload" href="${p}" />`).join("\n")}
<script type="module" src="${entry.src}"></script>
<script type="application/ld+json">${jsonLd(id, page, locale)}</script>
</head>
<body>
  <div id="root" data-page="${id}">${render(id, locale)}</div>
</body>
</html>
`;
}

const written = [];
for (const [id, page] of Object.entries(PAGES)) {
  for (const locale of LOCALES) {
    const path = localePath(page.path, locale);
    const file = join(ROOT, path.endsWith("/") ? path + "index.html" : path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, pageHtml(id, page, locale));
    written.push(path);
  }
}

/* ---------- sitemap + robots ---------- */
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.values(PAGES).flatMap((page) => LOCALES.map((locale) => `  <url>
    <loc>${url(localePath(page.path, locale))}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="en" href="${url(localePath(page.path, "en"))}" />
    <xhtml:link rel="alternate" hreflang="pt-BR" href="${url(localePath(page.path, "pt"))}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${url(localePath(page.path, "en"))}" />
  </url>`)).join("\n")}
</urlset>
`;
writeFileSync(join(ROOT, "sitemap.xml"), sitemap);
writeFileSync(join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${url("/sitemap.xml")}\n`);

console.log(`Built ${written.length} pages:\n  ${written.join("\n  ")}`);
