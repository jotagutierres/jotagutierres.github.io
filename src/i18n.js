/* Language state. Each locale has its own URL (English at /, Portuguese under /pt/).
   The page is rendered in the URL's language; the EN/PT switch swaps copy in place
   and moves the address bar to the matching URL. */
import { useEffect, useState } from "react";
import { PAGES, localePath } from "./pages.js";

export const LANGUAGE_KEY = "carlos-portfolio-language";
let locale = "en";
let pageId = null;

export const getLocale = () => locale;

export function initLocale(nextLocale, nextPageId) {
  locale = nextLocale;
  pageId = nextPageId;
}

/* Root-relative internal paths ("/work/coral.html", "/#work") get the current locale prefix. */
export const link = (href) => localePath(href, locale);

export function setLocale(next) {
  if ((next !== "en" && next !== "pt") || next === locale) return;
  locale = next;
  try { window.localStorage.setItem(LANGUAGE_KEY, next); } catch (_) { /* storage may be unavailable */ }
  const page = PAGES[pageId];
  if (page) {
    window.history.replaceState(window.history.state, "", localePath(page.path, next) + window.location.hash);
    document.title = page.title[next];
    document.querySelector('meta[name="description"]')?.setAttribute("content", page.description[next]);
  }
  document.documentElement.lang = next === "pt" ? "pt-BR" : "en";
  window.dispatchEvent(new Event("portfolio-language-change"));
}

export function useLocale() {
  const [value, setValue] = useState(locale);
  useEffect(() => {
    const update = () => setValue(locale);
    window.addEventListener("portfolio-language-change", update);
    return () => window.removeEventListener("portfolio-language-change", update);
  }, []);
  return value;
}
