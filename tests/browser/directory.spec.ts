import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Account } from '../../src/types';
const accountData: Account[] = JSON.parse(readFileSync(new URL('../../src/data/accounts.json', import.meta.url), 'utf8'));

test('complete Arabic directory, original profile links, no console errors, and local font', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?lang=ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByTestId('account-card')).toHaveCount(76);
  for (const account of accountData) {
    const links = page.locator(`[data-account="${account.id}"] a`);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', account.url);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  }
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('16px "IBM Plex Sans Arabic"'))).toBe(true);
  const avatar = page.locator('[data-account="openai"] img');
  await expect(avatar).toBeVisible();
  await expect.poll(() => avatar.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('live bilingual search, category filters, empty state, sorting, and reset', async ({ page }) => {
  await page.goto('/?lang=ar');
  const search = page.getByRole('searchbox');
  await search.fill('ChatGPT');
  await expect(page.getByTestId('account-card')).toHaveCount(1);
  await expect(page.locator('[data-account="openai"]')).toBeVisible();
  await page.getByRole('button', { name: 'مسح البحث', exact: true }).click();
  await page.locator('.category-filters').getByRole('button', { name: 'المؤسسون', exact: true }).click();
  await expect(page.getByTestId('account-card')).toHaveCount(10);
  await search.fill('Sam Altman');
  await expect(page.getByTestId('account-card')).toHaveCount(1);
  await search.fill('no-such-account-xyz');
  await expect(page.getByText('لم نعثر على حسابات', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'عرض كل الحسابات', exact: true }).click();
  await expect(page.getByTestId('account-card')).toHaveCount(76);
  await page.getByRole('combobox').selectOption('name');
  const first = await page.getByTestId('account-card').first().getAttribute('data-account');
  expect(first).toBe([...accountData].sort((a,b) => a.name.localeCompare(b.name, 'en'))[0].id);
});

test('language switch updates every description, direction, title, and persists on reload', async ({ page }) => {
  await page.goto('/?lang=ar');
  await page.getByRole('button', { name: 'Switch to English', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle(/AI Directory/);
  for (const account of accountData) await expect(page.locator(`[data-account="${account.id}"] .account-description`)).toHaveText(account.description.en);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await page.getByRole('button', { name: 'التبديل إلى العربية', exact: true }).click();
  for (const account of accountData) await expect(page.locator(`[data-account="${account.id}"] .account-description`)).toHaveText(account.description.ar);
});

test('bookmarks persist after reload and can be removed', async ({ page }) => {
  await page.goto('/?lang=en');
  await page.locator('[data-account="openai"]').getByRole('button', { name: 'Bookmark account: OpenAI', exact: true }).click();
  await page.getByRole('tab', { name: /Bookmarked/ }).click();
  await expect(page.getByTestId('account-card')).toHaveCount(1);
  await page.reload();
  await expect(page.getByTestId('account-card')).toHaveCount(1);
  await page.locator('[data-account="openai"]').getByRole('button', { name: 'Remove bookmark: OpenAI', exact: true }).click();
  await expect(page.getByText('Make this directory yours', { exact: true })).toBeVisible();
});

test('about dialog, audit link, keyboard shortcuts, and deep links', async ({ page }) => {
  await page.goto('/?lang=en&category=leaders&q=Sam');
  await expect(page.getByTestId('account-card')).toHaveCount(1);
  await expect(page.locator('[data-account="sama"]')).toBeVisible();
  await page.keyboard.press('/');
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.locator('.primary-nav').getByRole('button', { name: 'About the directory', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const response = await page.request.get('/profile-audit.json');
  expect(response.ok()).toBe(true);
  expect((await response.json()).accounts).toHaveLength(76);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

for (const width of [320, 390, 768, 1024, 1440]) {
  for (const language of ['ar', 'en']) {
    test(`responsive ${width}px ${language}: no horizontal overflow, accessible controls`, async ({ page }) => {
      await page.setViewportSize({ width, height: 950 });
      await page.goto(`/?lang=${language}`);
      await expect(page.getByTestId('account-card')).toHaveCount(76);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const card = page.getByTestId('account-card').first();
      await card.scrollIntoViewIfNeeded();
      await expect(card.getByRole('link', { name: /Follow OpenAI on X|متابعة حساب OpenAI على X/ })).toBeVisible();
      if (width <= 640) {
        await expect(page.locator('.mobile-nav')).toBeVisible();
        await page.locator('.menu-toggle').click();
        await expect(page.locator('.sidebar')).toBeVisible();
        await page.locator('.sidebar-category').filter({ hasText: language === 'ar' ? 'المؤسسون' : 'Founders' }).click();
        await expect(page.getByTestId('account-card')).toHaveCount(10);
        await expect(page.locator('.sidebar')).not.toBeVisible();
      }
    });
  }
}

test('failed images display neutral initials without substitute photos', async ({ page }) => {
  await page.route('https://pbs.twimg.com/**', route => route.abort());
  await page.goto('/?lang=en');
  await expect(page.locator('[data-account="openai"] .avatar [role="img"]')).toHaveAttribute('aria-label', 'Profile image unavailable for @OpenAI');
  await expect(page.locator('[data-account="openai"] img')).toHaveCount(0);
});

test('share copies the active language, search, and category URL', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }));
  await page.goto('/?lang=en&category=leaders&q=Sam');
  await page.getByRole('button', { name: 'Share directory', exact: true }).click();
  await expect(page.getByText('Directory link copied', { exact: true })).toBeVisible();
  const copied = new URL(await page.evaluate(() => navigator.clipboard.readText()));
  expect(copied.searchParams.get('lang')).toBe('en');
  expect(copied.searchParams.get('category')).toBe('leaders');
  expect(copied.searchParams.get('q')).toBe('Sam');
});

test('keyboard tab selection and unavailable browser storage remain functional', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('Storage disabled'); };
    Storage.prototype.setItem = () => { throw new Error('Storage disabled'); };
  });
  await page.goto('/?lang=en');
  await page.locator('[data-account="openai"]').getByRole('button', { name: 'Bookmark account: OpenAI', exact: true }).click();
  await page.getByRole('tab', { name: /All accounts/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /Bookmarked/ })).toBeFocused();
  await expect(page.getByTestId('account-card')).toHaveCount(1);
});
