const assert = require('node:assert/strict');
const { mkdir } = require('node:fs/promises');
const { chromium, firefox, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const engine = process.env.PORTFOLIO_BROWSER || 'chromium';
const browserType = { chromium, firefox, webkit }[engine];
if (!browserType) throw new Error('Unknown browser engine: ' + engine);

const base = process.env.PORTFOLIO_URL || 'http://127.0.0.1:8179/Muhammad_Irfan_Waseem_Portfolio/';
const widths = [320, 360, 375, 390, 393, 414, 430, 480, 600, 768, 820, 1024, 1280, 1366, 1440, 1536, 1836, 1920, 2560];
const viewports = [
  ...widths.map(width => ({ width, height: width <= 480 ? 844 : 900 })),
  { width: 844, height: 390 },
  { width: 1024, height: 768 }
];
const projects = require('../src/projects.json');
const routes = ['', 'work/', 'profile/', 'skills/', 'contact/', ...projects.map(project => 'work/' + project.id + '/'), '404.html'];

async function run() {
  const browser = await browserType.launch({
    executablePath: engine === 'chromium' ? process.env.CHROMIUM_PATH : undefined,
    timeout: 40000
  });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  try {
    const failures = [];
    page.on('pageerror', error => failures.push(error.message));
    page.on('requestfailed', request => {
      const reason = request.failure()?.errorText;
      // Resizing or navigating can cancel a superseded responsive image request.
      if (!['net::ERR_ABORTED', 'NS_BINDING_ABORTED'].includes(reason)) {
        failures.push(reason + ' ' + request.url());
      }
    });
    page.on('response', response => {
      if (response.url().startsWith(base) && response.status() >= 400) {
        failures.push(response.status() + ' ' + response.url());
      }
    });
    page.on('console', message => {
      if (message.type() === 'error') failures.push(message.text());
    });
    let checked = 0;
    for (const route of routes) {
      assert.equal((await page.goto(base + route, { waitUntil: 'domcontentloaded' })).status(), 200, route || 'homepage');
      for (const colorScheme of ['dark', 'light']) {
        await page.emulateMedia({ colorScheme });
        for (const viewport of viewports) {
          const { width, height } = viewport;
          await page.setViewportSize(viewport);
          const state = await page.evaluate(() => {
            const ledge = document.querySelector('.scene-ledge');
            const ratio = ledge?.getBoundingClientRect();
            return {
              overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
              broken: [...document.images].filter(image => image.complete && !image.naturalWidth).length,
              ratio: ratio ? ratio.width / ratio.height : null
            };
          });
          assert.equal(state.overflow, false, `${route} ${width}x${height} ${colorScheme} overflow`);
          assert.equal(state.broken, 0, `${route} ${width}x${height} ${colorScheme} image load`);
          if (state.ratio) assert.ok(Math.abs(state.ratio - 1.5) < 0.01);
          checked++;
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    for (const project of projects) {
      await page.goto(base, { waitUntil: 'domcontentloaded' });
      await Promise.all([
        page.waitForURL(base + 'work/' + project.id + '/', { waitUntil: 'domcontentloaded' }),
        page.getByRole('link', { name: 'Read the ' + project.title + ' case study' }).click({ noWaitAfter: true })
      ]);
      assert.equal(page.url(), base + 'work/' + project.id + '/');
      assert.equal(await page.getByRole('heading', { level: 1 }).textContent(), project.title);
      assert.equal(await page.locator('.case-header .project-cover img').evaluate(async image => (await image.decode(), image.naturalWidth > 0)), true);
    }
    await page.goto(base + 'work/hire-ready/', { waitUntil: 'domcontentloaded' });
    const opener = page.getByRole('link', { name: 'Enlarge Light interface concept' });
    await opener.click();
    const viewer = page.getByRole('dialog');
    await viewer.getByText(/Light interface concept/).waitFor();
    assert.ok(await page.locator('html').evaluate(root => root.classList.contains('capture-open')));
    await page.keyboard.press('ArrowRight');
    await viewer.getByText(/Dark interface concept/).waitFor();
    await viewer.locator('img').evaluate(image => image.decode());
    await page.keyboard.press('Escape');
    await viewer.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Enlarge Light interface concept');
    assert.equal(await page.locator('html').evaluate(root => root.classList.contains('capture-open')), false);
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    const menu = page.getByRole('button', { name: 'Open navigation' });
    await menu.click();
    await page.keyboard.press('Escape');
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    assert.ok(await menu.evaluate(element => document.activeElement === element));
    await page.locator('[data-theme-toggle]').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.goto(base + 'work/', { waitUntil: 'domcontentloaded' });
    const search = page.getByRole('searchbox', { name: 'Search projects' });
    await search.fill('hotel swing');
    assert.equal(await page.locator('[data-category]:visible').count(), 1);
    await page.getByRole('button', { name: 'Mobile app', exact: true }).click();
    assert.ok(await page.getByText(/No projects match your search/).isVisible());
    await search.clear();
    await page.locator('[data-filter]').nth(1).click();
    assert.equal(await page.locator('[data-category]:visible').count(), 1);
    await page.locator('[data-filter]').first().click();
    await page.getByLabel('Technology', { exact: true }).selectOption('Java 21');
    await page.getByLabel('Development status').selectOption({ label: 'Public Java beta · v0.1.2-beta.1' });
    assert.equal(await page.locator('[data-category]:visible').count(), 1);
    assert.equal(await page.locator('[data-category]:visible h2').textContent(), 'Hotel Management System');
    await page.getByRole('button', { name: 'Clear filters' }).click();
    assert.ok(await search.evaluate(element => document.activeElement === element));
    assert.equal(await page.locator('[data-category]:visible').count(), projects.length);
    await page.locator('.work-archive .project-cover img').evaluateAll(images => Promise.all(images.map(image => {
      image.loading = 'eager';
      return image.decode();
    })));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    const pause = page.getByRole('button', { name: /Pause motion/ });
    await pause.click();
    assert.equal(await pause.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.hero[data-active]').count(), 0);
    await pause.click();
    assert.equal(await pause.getAttribute('aria-pressed'), 'false');
    const plain = await browser.newPage({ javaScriptEnabled: false });
    await plain.goto(base);
    assert.ok(await plain.getByRole('heading', { level: 1 }).isVisible());
    assert.ok(await plain.getByRole('link', { name: /Explore my work/ }).isVisible());
    const degraded = await browser.newPage();
    await degraded.route('**/assets/hero-ledge*.webp', route => route.abort());
    await degraded.goto(base);
    assert.ok(await degraded.getByRole('heading', { level: 1 }).isVisible());
    assert.deepEqual(failures, []);
    console.log(JSON.stringify({ engine, checked, failures, mobileMenu: true, theme: true, filters: true,
      pause: true, noJavaScript: true, missingDecoration: true }));
  } catch (error) {
    await mkdir('test-results', { recursive: true });
    await page.screenshot({ path: 'test-results/' + engine + '-failure.png', timeout: 5000 }).catch(() => {});
    throw error;
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
