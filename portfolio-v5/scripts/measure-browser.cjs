const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const directory = 'screenshots/performance-hardening';
const url = process.env.PORTFOLIO_URL || 'http://127.0.0.1:8179/Muhammad_Irfan_Waseem_Portfolio/';
const label = process.argv[2] || 'sample';
const profiles = [
  { mode: 'mobile', width: 390, height: 844, cpu: 4, latency: 150, throughput: 200000 },
  { mode: 'desktop', width: 1440, height: 900, cpu: 1, latency: 40, throughput: 1250000 }
];

async function sample(browser, profile, run) {
  const { mode, width, height, cpu, latency, throughput } = profile;
  const mobile = mode === 'mobile';
  const context = await browser.newContext({
    viewport: { width, height }, colorScheme: 'dark', isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1
  });
  try {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency, downloadThroughput: throughput, uploadThroughput: throughput
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
    await page.addInitScript(() => {
      const stats = { lcp: null, cls: 0, tbt: 0, long: 0 };
      window.stats = stats;
      const observers = {
        'largest-contentful-paint': entry => { stats.lcp = entry.startTime; },
        'layout-shift': entry => { if (!entry.hadRecentInput) stats.cls += entry.value; },
        longtask: entry => { stats.long++; stats.tbt += Math.max(entry.duration - 50, 0); }
      };
      for (const [type, record] of Object.entries(observers)) {
        new PerformanceObserver(list => list.getEntries().forEach(record)).observe({ type, buffered: true });
      }
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url, { waitUntil: 'load', timeout: 18000 });
    await page.waitForTimeout(2300);
    const metrics = await page.evaluate(() => {
      const image = document.querySelector('.scene-ledge');
      const box = image.getBoundingClientRect();
      return {
        fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
        ...window.stats,
        ratio: box.width / box.height,
        intrinsic: image.naturalWidth / image.naturalHeight,
        bytes: performance.getEntriesByType('resource').reduce((total, item) => total + item.transferSize, 0),
        overflow: document.documentElement.scrollWidth > innerWidth
      };
    });
    if (run === 1) await page.screenshot({ path: `${directory}/${label}-${mode}.jpg`, type: 'jpeg', quality: 85 });
    return { mode, run, ...metrics, errors };
  } finally {
    await context.close();
  }
}

async function main() {
  if (!/^[a-z0-9-]+$/i.test(label)) throw new Error('Use an alphanumeric benchmark label.');
  fs.mkdirSync(directory, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, timeout: 35000 });
  try {
    const results = [];
    for (const profile of profiles) {
      for (let run = 1; run <= 5; run++) results.push(await sample(browser, profile, run));
    }
    fs.writeFileSync(`${directory}/${label}.json`, JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results));
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});