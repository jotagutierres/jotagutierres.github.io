// Generates image assets: WebP covers and portrait, Open Graph cards (1200×630) and favicons.
// Run after `npm run build` (OG cards reuse each built page's h1). Needs Google Chrome installed
// (set CHROME_PATH to override the default location).
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { startServer } from "./serve.mjs";
import { PAGES, LOCALES, localePath } from "../src/pages.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(ROOT, ".cache", "img");
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const COVERS = {
  fordpass: "VRKHcCTF7ctnBzXxlql8cKU4Xys",
  coral: "6uUfpGxnMMLw7kklMyIlYclV4mo",
  telesena: "6eWjjIG48XJday0WL9mYH9Yg5Hw",
  ranger: "mV7iW9VZk0QREGOTfWRoRTglcM",
};
const COVER_WIDTHS = [800, 1600, 2400];

mkdirSync(CACHE, { recursive: true });
mkdirSync(join(ROOT, "images", "work"), { recursive: true });
mkdirSync(join(ROOT, "images", "og"), { recursive: true });

/* ---------- covers (originals were hosted on Framer) ---------- */
for (const [key, id] of Object.entries(COVERS)) {
  const source = join(CACHE, `${key}.jpg`);
  if (!existsSync(source)) {
    const res = await fetch(`https://framerusercontent.com/images/${id}.jpg`);
    if (!res.ok) throw new Error(`Could not download ${key} cover: ${res.status}`);
    writeFileSync(source, Buffer.from(await res.arrayBuffer()));
  }
  for (const width of COVER_WIDTHS) {
    await sharp(source).resize({ width }).webp({ quality: 78 }).toFile(join(ROOT, "images", "work", `${key}-${width}.webp`));
  }
}
await sharp(join(ROOT, "images", "carlos.jpg")).webp({ quality: 82 }).toFile(join(ROOT, "images", "carlos.webp"));

/* ---------- OG cards + icons, rendered with the site's own CSS and fonts ---------- */
const server = await startServer(0, ROOT);
const base = `http://localhost:${server.address().port}/`;
const head = `<base href="${base}">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="case-study.css">`;

const cardCss = `
  html, body { width: 1200px; height: 630px; overflow: hidden; min-height: 0; }
  .og { box-sizing: border-box; width: 1200px; height: 630px; padding: 56px 64px; display: flex; flex-direction: column; justify-content: space-between; }
  .og__top { display: flex; justify-content: space-between; align-items: baseline; font-size: 22px; }
  .og__top .nav__role { font-size: 18px; }
  .og__top .k { font: 500 15px/1 var(--f-mono); color: var(--fg-muted); text-transform: uppercase; letter-spacing: .06em; }
  .og h1 { margin: 0; }
  .og .hero__title { font-size: 136px; }
  .og .cs-hero__title { font-size: 112px; max-width: none; }
`;

function cardHtml(h1, label) {
  return `<!doctype html><html><head>${head}<style>${cardCss}</style></head><body>
    <div class="og">
      <div class="og__top"><span class="nav__brand">Carlos Gutierres<span class="nav__role">Product engineer</span></span><span class="k">${label}</span></div>
      ${h1}
    </div></body></html>`;
}

function builtH1(id, locale) {
  const path = localePath(PAGES[id].path, locale);
  const html = readFileSync(join(ROOT, path.endsWith("/") ? path + "index.html" : path), "utf8");
  const h1 = html.match(/<h1[\s\S]*?<\/h1>/)[0];
  return h1.replace(/<span class="sr-only">[\s\S]*?<\/span>/, "");
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage();

async function shoot(html, width, height, out) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  // Shrink the case title until it fits the card.
  await page.evaluate(() => {
    const t = document.querySelector(".cs-hero__title");
    if (!t) return;
    let size = 112;
    while (size > 48 && (t.scrollWidth > 1072 || t.getBoundingClientRect().height > 400)) t.style.fontSize = `${size -= 4}px`;
  });
  return page.screenshot({ type: "png", clip: { x: 0, y: 0, width, height } });
}

for (const [id] of Object.entries(PAGES)) {
  for (const locale of id === "home" ? ["en"] : LOCALES) {
    const label = id === "home" ? "jotagutierres.github.io" : locale === "pt" ? "Estudo de caso" : "Case study";
    const png = await shoot(cardHtml(builtH1(id, locale), label), 1200, 630);
    const name = id === "home" ? "home.jpg" : `${id}-${locale}.jpg`;
    await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(join(ROOT, "images", "og", name));
  }
}

/* Icon: the serif "C" with the site's red full stop. */
function iconHtml(size, rounded) {
  return `<!doctype html><html><head>${head}<style>
    html, body { width: ${size}px; height: ${size}px; min-height: 0; background: transparent; overflow: hidden; }
    .i { width: ${size}px; height: ${size}px; display: grid; place-items: center; background: var(--bg); border-radius: ${rounded ? size * 0.22 : 0}px;
      font-family: var(--f-serif); font-size: ${size * 0.9}px; line-height: 1; color: var(--fg); letter-spacing: -0.04em; }
    .i span { color: var(--accent); }
    .i b { font-weight: 400; transform: translate(${size * 0.02}px, -${size * 0.04}px); }
  </style></head><body><div class="i"><b>C<span>.</span></b></div></body></html>`;
}
await page.setViewport({ width: 180, height: 180 });
const touch = await shoot(iconHtml(180, false), 180, 180);
await sharp(touch).png().toFile(join(ROOT, "apple-touch-icon.png"));
const icon = await shoot(iconHtml(192, true), 192, 192);
await sharp(icon).png().toFile(join(ROOT, "icon-192.png"));
await browser.close();
server.close();

/* favicon.ico with 16, 32 and 48 px PNG entries */
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => sharp(icon).resize(s, s).png().toBuffer()));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e); header.writeUInt8(s, e + 1); header.writeUInt8(0, e + 2); header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(pngs[i].length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += pngs[i].length;
});
writeFileSync(join(ROOT, "favicon.ico"), Buffer.concat([header, ...pngs]));

console.log("Assets written: images/work/*.webp, images/carlos.webp, images/og/*.jpg, favicon.ico, icon-192.png, apple-touch-icon.png");
