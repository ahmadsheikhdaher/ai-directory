import { Bookmark, ExternalLink } from 'lucide-react';
import type { Account, Category, Language } from '../types';
import { messages } from '../i18n';
import { Avatar } from './Avatar';

export function AccountCard({ account, category, language, saved, onBookmark, onCategory }: {
  account: Account; category: Category; language: Language; saved: boolean;
  onBookmark: (id: string) => void; onCategory: (id: string) => void;
}) {
  const t = messages[language];
  return (
    <article className="account-card" data-testid="account-card" data-account={account.id}>
      <a className="avatar-link" href={account.url} target="_blank" rel="noopener noreferrer" aria-label={`${account.name} ${t.onX}`}>
        <Avatar account={account} language={language} />
      </a>
      <div className="account-body min-w-0">
        <div className="account-heading">
          <a className="account-identity min-w-0" href={account.url} target="_blank" rel="noopener noreferrer">
            <h3 dir="auto">{account.name}</h3>
            <span className="handle" dir="ltr">@{account.handle}</span>
          </a>
          <div className="account-actions">
            <button className={`icon-button bookmark-button ${saved ? 'is-saved' : ''}`} aria-label={`${saved ? t.unsave : t.save}: ${account.name}`} aria-pressed={saved} onClick={() => onBookmark(account.id)}>
              <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
            </button>
            <a className="follow-button" href={account.url} target="_blank" rel="noopener noreferrer" aria-label={`${t.followLabel} ${account.name} ${t.onX}`}>
              {t.follow}<ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
        <p className="account-description" dir={language === 'ar' ? 'rtl' : 'ltr'}>{account.description[language]}</p>
        <button className={`category-tag category-${category.id}`} onClick={() => onCategory(category.id)}>{category.label[language]}</button>
      </div>
    </article>
  );
}
