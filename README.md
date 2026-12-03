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
