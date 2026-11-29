export function normalizeSearch(value) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').toLowerCase().trim();
}

export function filterAccounts(accounts, categories, { query = '', category = 'all', savedOnly = false, bookmarks = [], sort = 'original' } = {}) {
  const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const categoryMap = new Map(categories.map(item => [item.id, item]));
  const result = accounts.filter(account => {
    if (category !== 'all' && account.category !== category) return false;
    if (savedOnly && !bookmarks.includes(account.id)) return false;
    const group = categoryMap.get(account.category);
    const text = normalizeSearch([account.name, `@${account.handle}`, account.description.ar, account.description.en, group?.label.ar, group?.label.en].join(' '));
    return words.every(word => text.includes(word));
  });
  return sort === 'name' ? result.sort((a, b) => a.name.localeCompare(b.name, 'en')) : result;
}
