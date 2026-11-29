import { useState } from 'react';
import type { Account, Language } from '../types';
import { messages } from '../i18n';

export function Avatar({ account, language, small = false }: { account: Account; language: Language; small?: boolean }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const t = messages[language];
  const available = account.avatar.status === 'verified' && account.avatar.url && !failed;
  const initial = account.name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 1).toUpperCase() || '?';
  return (
    <span className={`avatar ${small ? 'avatar-small' : ''}`}>
      {available ? <>{!loaded && <span aria-hidden="true">{initial}</span>}<img className={loaded ? 'avatar-loaded' : ''} src={account.avatar.url!} alt={`${t.profileImage} ${account.name}`} loading="lazy" decoding="async" referrerPolicy="no-referrer" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} /></>
        : <span role="img" aria-label={`${t.imageUnavailable} @${account.handle}`} title={`${t.imageUnavailable} @${account.handle}`}>{initial}</span>}
    </span>
  );
}
