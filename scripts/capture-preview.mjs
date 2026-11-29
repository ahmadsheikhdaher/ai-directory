import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  const views = [
    { language: 'ar', width: 1440, height: 1050, name: 'desktop-ar' },
    { language: 'en', width: 1440, height: 1050, name: 'desktop-en' },
    { language: 'ar', width: 390, height: 1000, name: 'mobile-ar' },
    { language: 'en', width: 390, height: 1000, name: 'mobile-en' },
    { language: 'ar', width: 768, height: 1050, name: 'tablet-ar' },
  ];
  for (const view of views) {
    await page.setViewportSize({ width: view.width, height: view.height });
    await page.goto(`http://127.0.0.1:5173/?lang=${view.language}`);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('img').evaluateAll(async images => {
      const visible = images.filter(img => {
        const rectangle = img.getBoundingClientRect();
        return rectangle.top < innerHeight && rectangle.bottom > 0;
      });
      await Promise.all(visible.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 7000);
        });
      }));
    });
    await page.screenshot({ path: `artifacts/${view.name}.png` });
    console.log(view.name, await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      localFontLoaded: document.fonts.check('16px "IBM Plex Sans Arabic"'),
    })));
  }
} finally {
  await browser.close();
}
