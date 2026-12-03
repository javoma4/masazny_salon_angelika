# Masážny salón Angelika – web

Statický web (jeden súbor `index.html` + priečinok `img/`). Nepotrebuje žiadny build.

## Nasadenie na Cloudflare Pages
1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → vybrať tento repozitár.
2. Framework preset: **None**, Build command: *(prázdne)*, Build output directory: `/`.
3. Save and Deploy. Potom v Custom domains pridať `masaznysalonangelika.sk` / `www.masaznysalonangelika.sk`.

## Úpravy
- Ceny a služby: sekcia `#cennik` a karty v `#masaze` v `index.html`.
- Detaily masáží (fakty, ceny v okne): objekt `DATA` v skripte na konci `index.html`.
