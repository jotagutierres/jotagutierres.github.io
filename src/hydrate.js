/* Hydrates the pre-rendered page in the language of its URL. */
import { hydrateRoot } from "react-dom/client";
import { initLocale } from "./i18n.js";

export function hydrate(render) {
  const root = document.getElementById("root");
  const page = root.dataset.page;
  initLocale(document.documentElement.lang === "pt-BR" ? "pt" : "en", page);
  hydrateRoot(root, render(page));
}
