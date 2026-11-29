# Auditoria de SEO: antes e depois

Escopo: SEO on-site do portfólio, sem ações externas. Branch `feat/seo`.

## Antes

**Lighthouse mobile, site publicado (jotagutierres.github.io)**

| Página | Performance | Acessibilidade | Boas práticas | SEO | FCP | LCP | TBT | Peso |
|---|---|---|---|---|---|---|---|---|
| Home | 52 | 100 | 96 | 100 | 6,9 s | 7,0 s | 360 ms | 1.516 KiB |
| FordPass CRM | 43 | 98 | 96 | 90 | — | 7,0 s | 680 ms | — |
| Coral | 47 | 100 | 96 | 91 | — | 8,5 s | 450 ms | — |

**Lighthouse mobile, servidor local (mesma base de comparação do "depois")**

| Página | Performance | SEO | LCP | TBT |
|---|---|---|---|---|
| Home | 45 | 100 | 7,8 s | 590 ms |
| FordPass CRM | 38 | 90 | — | 1.020 ms |
| Coral | 43 | 91 | 8,7 s | — |

**Problemas encontrados**

- HTML bruto vazio: `<div id="root">` sem conteúdo, sem `h1` nem texto. Tudo dependia de React de desenvolvimento + Babel Standalone compilando JSX no navegador.
- Sem URL própria para português: o idioma trocava só via `?lang=`/localStorage, então o Google indexava uma única versão.
- Cases sem meta description; títulos dinâmicos via JS.
- Sem `canonical`, `hreflang`, Open Graph/Twitter completos, imagem OG, JSON-LD.
- `/robots.txt`, `/sitemap.xml`, `/favicon.ico` e `/pt/` retornavam 404.
- Imagens dos cases vindas do CDN do Framer em PNG/JPG, sem WebP nem `srcset`.
- Erros no console, JS não minificado, recursos bloqueando a renderização.

## O que mudou

1. **Pré-render**: `npm run build` (esbuild + `react-dom/server`) gera HTML estático completo para as 12 páginas e hidrata com bundle de produção minificado. Babel Standalone e React de desenvolvimento saíram do navegador.
2. **URLs por idioma**: inglês em `/` e `/work/*`, português em `/pt/` e `/pt/work/*`, com `hreflang` en / pt-BR / x-default em cada página e no sitemap. O botão EN/PT continua trocando sem recarregar, agora atualizando a URL. Links antigos com `?lang=pt` redirecionam para `/pt/`.
3. **Metas**: título e description únicos por página e idioma (`src/pages.js`), `canonical`, Open Graph (`profile` na home, `article` nos cases) e Twitter `summary_large_image`.
4. **Imagens OG 1200×630** geradas a partir do `h1` real de cada página, com as fontes e cores do site (`images/og/`).
5. **JSON-LD**: `Person` (cargo, São Paulo, VML Brasil, formação, idiomas, LinkedIn, GitHub), `WebSite`, `ProfilePage` na home e `Article` + `BreadcrumbList` nos cases.
6. **sitemap.xml** com alternates por idioma e **robots.txt** apontando para ele. `404.html` com `noindex` e funcionando em `/pt/`.
7. **Favicon** (`favicon.ico`, `icon-192.png`, `apple-touch-icon.png`).
8. **Imagens**: capas em WebP local (800/1600/2400 px) com `srcset`, `width`/`height`, `loading="lazy"` abaixo da dobra e `fetchpriority="high"` na capa de cada case. Alt descritivo nas miniaturas.
9. **Cases**: `h1` com o nome do projeto (prefixo só para leitores de tela/buscadores, sem mudar o visual), uma linha de introdução com papel e resultado, links internos encadeando todos os cases e de volta à home.

Visual: comparação de screenshots (desktop e mobile, EN e PT, home + 5 cases) mostrou a home idêntica pixel a pixel. Nos cases, a única diferença é a nova linha de introdução abaixo do subtítulo.

## Depois

**Lighthouse mobile, servidor local** (sem compressão gzip; o GitHub Pages comprime, então o publicado tende a ficar melhor)

| Página | Performance | Acessibilidade | Boas práticas | SEO | FCP | LCP | TBT | Peso |
|---|---|---|---|---|---|---|---|---|
| Home | 95 | 100 | 100 | 100 | 2,3 s | 2,5 s | 0 ms | 342 KiB |
| Home PT | 84 | 100 | 100 | 100 | 3,3 s | 3,5 s | 0 ms | 342 KiB |
| FordPass CRM | 84 | 98 | 100 | 100 | 3,5 s | 3,5 s | 0 ms | 346 KiB |
| Coral | 85 | 100 | 100 | 100 | 3,3 s | 3,3 s | 0 ms | 326 KiB |

Sem erros de console nas 12 páginas. HTML bruto agora traz `h1`, textos, cases e dados estruturados.

## Pendências

- **Aprovação do dono** para a linha de introdução nos cases ("My role: … The result: …"), único texto visível novo. Usa só cargo e métricas que já estavam nas páginas.
- **Meta de verificação do Google**: o lugar está reservado. Basta preencher `GOOGLE_SITE_VERIFICATION` em `scripts/build.mjs` e rodar `npm run build`.
- Itens pré-existentes não alterados: `aria-label` dos botões EN/PT diferente do texto visível, e ordem de headings no case FordPass CRM (h4 depois de h2).
