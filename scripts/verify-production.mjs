import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

// Serve dist under a repository prefix, as GitHub Pages does for project sites.
const root = resolve('dist');
const prefix = '/ai-directory/';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (!pathname.startsWith(prefix)) throw new Error('Outside repository prefix');
    const relative = pathname.slice(prefix.length) || 'index.html';
    const path = resolve(root, relative);
    if (!path.startsWith(root + sep)) throw new Error('Outside build directory');
    const data = await readFile(path);
    response.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
    response.end(data);
  } catch { response.writeHead(404); response.end('Not found'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.url().startsWith(origin) && !response.ok()) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto(`${origin}${prefix}?lang=en&category=leaders&q=Sam`);
  await page.locator('[data-account="sama"]').waitFor();
  assert.equal(await page.getByTestId('account-card').count(), 1);
  assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
  await page.getByRole('button', { name: 'التبديل إلى العربية', exact: true }).click();
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => document.fonts.check('16px "IBM Plex Sans Arabic"')), true);
  assert.equal((await page.request.get(`${origin}${prefix}profile-audit.json`)).ok(), true);
  assert.equal((await page.request.get(`${origin}${prefix}favicon.svg`)).ok(), true);
  await page.locator('.primary-nav button').first().click();
  assert.equal(await page.getByTestId('account-card').count(), 76);
  assert.deepEqual(errors, []);
  console.log('Production smoke passed: repository subpath, JS/CSS/fonts, 76 accounts, deep link, bilingual directions, audit JSON, favicon, and no page errors.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
