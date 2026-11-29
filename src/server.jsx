/* Server-side render used by scripts/build.mjs to write static HTML for every page and locale. */
import { renderToString } from "react-dom/server";
import { initLocale } from "./i18n.js";
import { App } from "./app.jsx";
import { FordCase } from "./ford-case.jsx";
import { CaseStudyPage } from "./case-study.jsx";
import { CASES } from "./cases/index.js";

export function render(pageId, locale) {
  initLocale(locale, pageId);
  const tree = pageId === "home" ? <App />
    : pageId === "fordcase" ? <FordCase />
    : <CaseStudyPage slug={pageId} data={CASES[pageId]} />;
  return renderToString(tree);
}
