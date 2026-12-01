import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { createDemoAccount } from './demo-account.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.env.PORTFOLIO_ADMIN_URL || 'http://127.0.0.1:8187/Muhammad_Irfan_Waseem_Portfolio/admin/';
const [viewer, admin] = await Promise.all([createDemoAccount(), createDemoAccount({ administrator: true })]);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  async function waitMessage(text) {
    await page.getByRole('status').filter({ hasText: text }).waitFor({ timeout: 15000 });
  }
  async function signIn(account) {
    await page.getByLabel('Email').fill(account.email);
    await page.getByLabel('Password').fill(account.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
  }
  await page.goto(url);
  await signIn(viewer);
  await waitMessage('does not have administrator access');
  assert.equal(await page.getByRole('button', { name: 'New project' }).isVisible(), false);
  await signIn(admin);
  await waitMessage('Signed in as a local administrator');
  await page.getByRole('button', { name: 'New project' }).click();
  await page.getByLabel('URL slug').fill('example-' + randomUUID());
  await page.getByLabel('Title').fill('Test project');
  await page.getByLabel('Summary').fill('A synthetic record for the local browser test.');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await waitMessage('Saved as draft');
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await waitMessage('Saved as published');
  await page.getByRole('button', { name: 'Test project · published' }).waitFor();
  await page.getByLabel('Search projects').fill('unmatched');
  await page.getByText('No matching projects.').waitFor();
  await page.getByLabel('Search projects').clear();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Archive', exact: true }).click();
  await waitMessage('Saved as archived');
  await page.getByRole('button', { name: 'Restore to draft' }).click();
  await waitMessage('Saved as draft');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole('button', { name: 'Sign out' }).click();
  await waitMessage('Sign in with an approved local administrator account');
  console.log('Admin browser checks passed: access, project editing, publishing, search, archive, restore, sign-out, and 390px layout.');
} finally {
  await browser.close();
}
