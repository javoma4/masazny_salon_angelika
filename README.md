# Masážny salón Angelika – web

Statický web v priečinku `public/` (`index.html` + `img/`). Nepotrebuje žiadny build.

## Nasadenie na Cloudflare
Repozitár obsahuje `wrangler.jsonc`, ktorý nasadí obsah `public/` ako statický web.

- **Workers (Create application → From Git repository):** vybrať tento repozitár, Build command nechať prázdny, Deploy command `npx wrangler deploy`.
- **Pages:** Framework preset None, Build command prázdny, Build output directory `public`.

Vlastnú doménu `masaznysalonangelika.sk` pridať v nastaveniach projektu (Domains / Custom domains).

## Úpravy
- Ceny a služby: sekcia `#cennik` a karty v `#masaze` v `public/index.html`.
- Detaily masáží (fakty, ceny v okne): objekt `DATA` v skripte na konci `public/index.html`.

## Meranie návštevnosti
Návštevy meria Cloudflare Web Analytics; skript vkladá do stránky Cloudflare sám. `Content-Security-Policy` v `public/_headers` ho musí povoliť: `https://static.cloudflareinsights.com` v `script-src` a `'self'` v `connect-src`.

Workflow `kontrola-merania.yml` to overuje v prehliadači pri každej zmene a raz denne. Keď meranie nefunguje, založí issue.
