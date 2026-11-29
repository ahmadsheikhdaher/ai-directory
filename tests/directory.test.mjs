import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { filterAccounts, normalizeSearch } from '../src/lib/directory.mjs';

const accounts = JSON.parse(await readFile(new URL('../src/data/accounts.json', import.meta.url)));
const categories = JSON.parse(await readFile(new URL('../src/data/categories.json', import.meta.url)));
const manifest = JSON.parse(await readFile(new URL('../docs/source-manifest.json', import.meta.url)));
const audit = JSON.parse(await readFile(new URL('../docs/profile-audit.json', import.meta.url)));

test('all 76 accounts preserve the PDF order, handle, URL, and page', async () => {
  assert.equal(accounts.length, 76);
  assert.equal(new Set(accounts.map(a => a.id)).size, 76);
  assert.deepEqual(accounts.map(a => ({ handle: a.handle, page: a.sourcePage, url: a.url })), manifest.accounts);
  assert.equal(createHash('sha256').update(await readFile(new URL('../X_AI_Directory_AR.pdf', import.meta.url))).digest('hex'), manifest.sha256);
  for (const account of accounts) {
    assert.match(account.description.ar, /\S/);
    assert.match(account.description.en, /\S/);
    assert.equal(account.url, `https://x.com/${account.handle}`);
  }
});
test('the six source category totals match 15, 10, 11, 12, 15, 13', () => {
  assert.deepEqual(categories.map(c => c.count), [15, 10, 11, 12, 15, 13]);
  for (const category of categories) assert.equal(accounts.filter(a => a.category === category.id).length, category.count);
});
test('search matches both languages, handles, mixed case, accents, and multiple words', () => {
  assert.ok(filterAccounts(accounts, categories, { query: '@OPENAI' }).some(a => a.id === 'openai'));
  assert.ok(filterAccounts(accounts, categories, { query: 'francois' }).some(a => a.id === 'fchollet'));
  assert.ok(filterAccounts(accounts, categories, { query: 'النَّماذج' }).some(a => a.id === 'huggingface'));
  assert.ok(filterAccounts(accounts, categories, { query: 'برمجه غيرموجودة' }).length === 0);
  assert.ok(filterAccounts(accounts, categories, { query: 'OpenAI ChatGPT' }).some(a => a.id === 'openai'));
  assert.equal(normalizeSearch('إِصْدَارَات'), normalizeSearch('اصدارات'));
});
test('category, search, and bookmarks intersect, and clearing filters restores all accounts', () => {
  assert.deepEqual(filterAccounts(accounts, categories, { query: 'OpenAI', category: 'official', savedOnly: true, bookmarks: ['openai', 'sama'] }).map(a => a.id), ['openai']);
  assert.equal(filterAccounts(accounts, categories, { savedOnly: true }).length, 0);
  assert.equal(filterAccounts(accounts, categories, { query: '   ' }).length, 76);
  assert.equal(filterAccounts(accounts, categories, { category: 'creative' }).length, 13);
});
test('name sorting leaves the source dataset unchanged', () => {
  const original = accounts.map(a => a.id);
  const sorted = filterAccounts(accounts, categories, { sort: 'name' });
  assert.equal(sorted.length, 76);
  assert.deepEqual(sorted.map(a => a.name), [...accounts.map(a => a.name)].sort((a, b) => a.localeCompare(b, 'en')));
  assert.deepEqual(accounts.map(a => a.id), original);
});
test('every image has an account-specific audit; verified images come only from original X CDN', () => {
  assert.equal(audit.accounts.length, 76);
  for (const account of accounts) {
    const record = audit.accounts.find(r => r.handle === account.handle);
    assert.ok(record);
    assert.equal(record.profileUrl, account.url);
    assert.equal(account.avatar.url, record.avatarUrl);
    if (account.avatar.status === 'verified') {
      assert.equal(record.identityMatched, true);
      assert.equal(record.profileStatus, 200);
      assert.equal(record.imageStatus, 200);
      assert.match(account.avatar.url, /^https:\/\/pbs\.twimg\.com\/profile_images\//);
    } else assert.equal(account.avatar.url, null);
  }
  for (const id of ['openai', 'elonmusk', 'sama']) assert.equal(accounts.find(a => a.id === id).avatar.status, 'verified');
});
