# landing

Single-page landing for a web development company. Plain HTML, CSS and vanilla JS: no frameworks, no runtime dependencies.

## Run

Serve the folder (language links use folder URLs like `/ru/`, so a server works better than opening the file):

```bash
npx serve .        # or: python3 -m http.server
```

## Structure

| Path | What it is |
| --- | --- |
| `src/template.html` | Page markup. Translatable text is marked with `data-i18n="key"` |
| `src/i18n.js` | All page text in English, Russian and Latvian |
| `scripts/build.js` | Generates the static pages, `sitemap.xml` and `robots.txt` (Node, zero dependencies) |
| `index.html` (Latvian, default), `en/index.html`, `ru/index.html` | Generated pages. Don't edit these directly |
| `src/styles.css` | All styles. The build inlines them into each page, so the first render waits for no CSS request |
| `script.js` | Behaviour shared by all pages |
| `favicon.svg`, `apple-touch-icon.png`, `og-image.png` | Icons and social preview image |
| `fonts/` | Self-hosted Inter and JetBrains Mono (SIL Open Font License). `inter-latin-ext` is cut down to Latin Extended-A (Latvian letters) |
| `_redirects` | 301s: `/lv/` → `/` (Latvian lives at the root), `/en` → `/en/`, `…/index.html` → folder URL |
| `_headers` | HSTS and other security headers; long caching for fonts, images and `script.js` (loaded as `script.js?v=<hash>`) |

After changing text or markup, regenerate:

```bash
node scripts/build.js
```

## Why one page per language

Search engines index one language per URL. Each language therefore has its own fully translated static page
(`/` Latvian, `/en/`, `/ru/`) with its own title, description, canonical link, `hreflang` alternates, Open Graph tags
and JSON-LD (`ProfessionalService` with priced services, `WebSite`, `WebPage`, `FAQPage`). The language switcher is a set of normal links.

## Before going live

1. Set `SITE_URL`, `BRAND` and `EMAIL` at the top of `scripts/build.js`, then rebuild. The email is written into the page split in two
   (`data-u` / `data-d`) and joined by `script.js`, so spam bots reading the source don't find it.
2. Replace the placeholder brand "AVerDem.Tech" in `src/i18n.js`, `src/template.html` and `og-image.png`.
3. Keep the hero numbers (20+ projects, 24h reply time) up to date.
4. Submit `https://your-domain/sitemap.xml` in Google Search Console (and Bing Webmaster Tools).
5. The contact form opens the visitor's mail app (`mailto:`). To receive submissions directly,
   replace that block in `script.js` with a `fetch()` POST to your API.

## Deploy (Cloudflare Workers)

`wrangler.jsonc` serves this folder as static assets; `.assetsignore` keeps `src/`, `scripts/`, `.git` and config files private.

In Cloudflare → Workers & Pages → Create → Import a repository:

| Field | Value |
| --- | --- |
| Build command | `node scripts/build.js` |
| Deploy command | `npx wrangler deploy` |
| Preview command | keep the default |

Check locally with `npx wrangler dev`.
