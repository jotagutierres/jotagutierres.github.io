/* Every indexable page, with its canonical (English) path and per-locale metadata.
   Used by the build (head tags, JSON-LD, sitemap) and by the client (EN/PT switch updates title and description). */

export const SITE_URL = "https://jotagutierres.github.io";
export const LOCALES = ["en", "pt"];

export const PAGES = {
  home: {
    path: "/",
    entry: "home",
    title: {
      en: "Carlos Gutierres — Product Engineer | Design Engineer & Full-Stack Developer",
      pt: "Carlos Gutierres — Product Engineer em São Paulo | Design Engineer e Full-Stack Developer",
    },
    description: {
      en: "Carlos Gutierres, product engineer in São Paulo. Design engineer and full-stack developer who designs and builds digital products end to end for Ford, Coral and Silvio Santos Group.",
      pt: "Carlos Gutierres, product engineer em São Paulo. Design engineer e desenvolvedor full-stack que desenha e constrói produtos digitais de ponta a ponta para Ford, Coral e Grupo Silvio Santos.",
    },
  },
  fordcase: {
    path: "/work/fordcase.html",
    entry: "fordcase",
    name: "FordPass CRM",
    client: "Ford Motor Company",
    year: "2024",
    cover: "fordpass",
    title: {
      en: "FordPass CRM: Connected Vehicle Activation in Brazil — Carlos Gutierres",
      pt: "FordPass CRM: ativação de veículos conectados no Brasil — Carlos Gutierres",
    },
    description: {
      en: "Case study: two CRM journeys, a push cadence and in-app UX writing that took Ford's connected-vehicle modem activation in Brazil from 11.3% to 16.5% and cut support requests by 43%.",
      pt: "Estudo de caso: duas jornadas de CRM, uma cadência de notificações e textos no app que elevaram a ativação do modem dos veículos conectados da Ford no Brasil de 11,3% para 16,5% e reduziram chamados em 43%.",
    },
  },
  fordpass: {
    path: "/work/fordpass.html",
    entry: "case",
    name: "FordPass®",
    client: "Ford Motor Company",
    year: "2022 – 2023",
    cover: "fordpass",
    title: {
      en: "FordPass® App Redesign for Ford Brazil — Carlos Gutierres",
      pt: "FordPass®: redesenho do app da Ford no Brasil — Carlos Gutierres",
    },
    description: {
      en: "Case study: redesigning the Brazilian FordPass® app around what owners open it to do. 42% fewer taps to schedule a service, 3× faster onboarding and a 4.6/5 app store rating.",
      pt: "Estudo de caso: redesenho do app FordPass® no Brasil em torno do que os proprietários precisam fazer. 42% menos toques para agendar, onboarding 3× mais rápido e nota 4,6/5 na loja.",
    },
  },
  coral: {
    path: "/work/coral.html",
    entry: "case",
    name: "Coral Brazil",
    client: "Coral (AkzoNobel)",
    year: "2024",
    cover: "coral",
    title: {
      en: "Coral Brazil: Landing Page System — Carlos Gutierres",
      pt: "Coral Brasil: sistema de landing pages — Carlos Gutierres",
    },
    description: {
      en: "Case study: a landing page system for Coral, the Brazilian paint brand founded in 1954, where colour leads every page. 12+ product pages and 60% less time to launch.",
      pt: "Estudo de caso: um sistema de landing pages para a Coral, marca brasileira de tintas fundada em 1954, em que a cor conduz cada página. 12+ páginas e 60% menos tempo até o lançamento.",
    },
  },
  telesena: {
    path: "/work/telesena.html",
    entry: "case",
    name: "Tele Sena",
    client: "Silvio Santos Group",
    year: "2024 – 2025",
    cover: "telesena",
    title: {
      en: "Tele Sena Design System Rebuild — Carlos Gutierres",
      pt: "Tele Sena: reestruturação do design system — Carlos Gutierres",
    },
    description: {
      en: "Case study: restructuring the design system behind Tele Sena, one of Brazil's best-known capitalization bonds. 400+ artefacts audited into one source of truth and 55% faster shipping.",
      pt: "Estudo de caso: reestruturação do design system da Tele Sena, um dos títulos de capitalização mais conhecidos do Brasil. 400+ artefatos auditados e entregas 55% mais rápidas.",
    },
  },
  ranger: {
    path: "/work/ranger.html",
    entry: "case",
    name: "Ranger Scroll Drive",
    client: "Ford Motor Company",
    year: "2021",
    cover: "ranger",
    title: {
      en: "Ranger Scroll Drive: Virtual Test Drive for Ford — Carlos Gutierres",
      pt: "Ranger Scroll Drive: test-drive virtual da Ford — Carlos Gutierres",
    },
    description: {
      en: "Case study: a lockdown-era virtual test drive where you steer a Ford Ranger with the scroll wheel. 4.2 minutes average time on page, 310% above the campaign benchmark.",
      pt: "Estudo de caso: um test-drive virtual criado durante o isolamento, em que você conduz uma Ford Ranger pela rolagem da página. 4,2 min de tempo médio, 310% acima da referência.",
    },
  },
};

/* Canonical paths are English; Portuguese lives under /pt/. */
export function localePath(path, locale) {
  if (!path || path[0] !== "/" || locale !== "pt") return path;
  return "/pt" + path;
}
