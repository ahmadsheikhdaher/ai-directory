import type { Account, Category } from '../types';
export function normalizeSearch(value: string): string;
export function filterAccounts(accounts: Account[], categories: Category[], options?: { query?: string; category?: string; savedOnly?: boolean; bookmarks?: string[]; sort?: string }): Account[];
