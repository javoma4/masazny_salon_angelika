// Otvorí web v prehliadači a overí, že meranie návštevnosti (Cloudflare Web Analytics) naozaj odošle návštevu.
//   CSP_FROM_REPO=1  použije Content-Security-Policy z public/_headers (kontrola pred nasadením)
//   WAIT_DEPLOY=1    najprv počká, kým je na webe CSP z public/_headers
//   SEND=1           návštevu naozaj odošle; inak ju zachytí, aby kontrola neskresľovala štatistiky
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const SITE = 'https://masaznysalonangelika.sk/';
const headers = fs.readFileSync(path.join(__dirname, '../../public/_headers'), 'utf8');
const repoCsp = headers.match(/^\s*Content-Security-Policy:\s*(.+?)\s*$/im)?.[1];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForDeploy() {
  for (let i = 0; i < 40; i++) {
    const r = await fetch(SITE).catch(() => null);
    if (r && r.headers.get('content-security-policy') === repoCsp) return;
    await sleep(15000);
  }
  throw new Error('Nová verzia hlavičiek sa na webe neobjavila do 10 minút.');
}

async function check() {
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
    proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined,
  });
  try {
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    });
    const page = await context.newPage();
    const log = [];
    page.on('console', (m) => { if (m.type() === 'error') log.push(m.text()); });
    page.on('requestfailed', (r) => log.push(`${r.url()}: ${r.failure()?.errorText}`));

    if (process.env.CSP_FROM_REPO) {
      await page.route(SITE, async (route) => {
        const response = await route.fetch();
        const h = { ...response.headers() };
        if (repoCsp) h['content-security-policy'] = repoCsp;
        else delete h['content-security-policy'];
        await route.fulfill({ response, headers: h });
      });
    }

    let sent;
    const done = new Promise((resolve) => { sent = resolve; });
    if (process.env.SEND) {
      page.on('response', (r) => {
        if (r.url().includes('/cdn-cgi/rum') && r.request().method() === 'POST') sent(r.status());
      });
    } else {
      await page.route('**/cdn-cgi/rum**', async (route) => {
        await route.fulfill({ status: 204 });
        sent(204);
      });
    }

    await page.goto(SITE, { waitUntil: 'load' });
    const status = await Promise.race([done, sleep(20000)]);
    if (!status) throw new Error(`Prehliadač návštevu neodoslal.\n${log.join('\n')}`);
    if (status >= 300) throw new Error(`Cloudflare návštevu odmietol (HTTP ${status}).`);
    console.log(`Meranie funguje, návšteva ${process.env.SEND ? `odoslaná (HTTP ${status})` : 'zachytená'}.`);
  } finally {
    await browser.close();
  }
}

(async () => {
  if (process.env.WAIT_DEPLOY) await waitForDeploy();
  for (let attempt = 1; ; attempt++) {
    try { await check(); process.exit(0); } catch (e) {
      if (attempt === 3) throw e;
      console.log(`Pokus ${attempt} zlyhal: ${e.message}`);
      await sleep(10000);
    }
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
