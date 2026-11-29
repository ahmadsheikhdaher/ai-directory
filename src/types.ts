export type Language = 'ar' | 'en';
export type Localized = Record<Language, string>;
export interface Account {
  id: string;
  handle: string;
  name: string;
  category: string;
  description: Localized;
  url: string;
  sourcePage: number;
  avatar: {
    status: string;
    url: string | null;
    sourceUrl: string;
    checkedAt: string | null;
  };
}
export interface Category {
  id: string;
  label: Localized;
  summary: Localized;
  count: number;
}
