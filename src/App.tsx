import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Bookmark, Bot, Building2, Check, ChevronDown, Code2, Compass, Globe2, Info, Menu, Microscope, Palette, Search, Share2, Sparkles, Users, X, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import accountData from './data/accounts.json';
import categoryData from './data/categories.json';
import { messages } from './i18n';
import { filterAccounts } from './lib/directory.mjs';
import type { Account, Category, Language } from './types';
import { AccountCard } from './components/AccountCard';
import { Avatar } from './components/Avatar';

const accounts: Account[] = accountData;
const categories: Category[] = categoryData;
const icons: Record<string, LucideIcon> = { official: Building2, leaders: Users, news: Zap, research: Microscope, coding: Code2, creative: Palette };
const shortKeys = { official: 'shortOfficial', leaders: 'shortLeaders', news: 'shortNews', research: 'shortResearch', coding: 'shortCoding', creative: 'shortCreative' } as const;
const knownIds = new Set(accounts.map(account => account.id));

function readStorage(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
}
function initialState() {
  const params = new URLSearchParams(location.search);
  const storedLanguage = readStorage('ai-directory-language');
  const language: Language = params.get('lang') === 'en' ? 'en' : params.get('lang') === 'ar' ? 'ar' : storedLanguage === 'en' ? 'en' : 'ar';
  return { language, query: params.get('q') || '', category: categories.some(c => c.id === params.get('category')) ? params.get('category')! : 'all', savedOnly: params.get('view') === 'saved' };
}

export default function App() {
  const [state, setState] = useState(initialState);
  const { language, query, category, savedOnly } = state;
  const [sort, setSort] = useState('original');
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const stored = readStorage('ai-directory-bookmarks');
    return Array.isArray(stored) ? [...new Set(stored.filter((id): id is string => typeof id === 'string' && knownIds.has(id)))] : [];
  });
  const [aboutOpen, setAboutOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const t = messages[language];
  const visible = useMemo(() => filterAccounts(accounts, categories, { query, category, savedOnly, bookmarks, sort }), [query, category, savedOnly, bookmarks, sort]);
  const verifiedCount = accounts.filter(a => a.avatar.status === 'verified').length;

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = `${t.title} | ${language === 'ar' ? 'AI Directory' : '76 curated AI accounts'}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.intro);
    try { localStorage.setItem('ai-directory-language', JSON.stringify(language)); } catch { /* Visit still works without storage. */ }
  }, [language, t.title, t.intro]);
  useEffect(() => {
    const url = new URL(location.href);
    for (const key of ['lang', 'q', 'category', 'view']) url.searchParams.delete(key);
    url.searchParams.set('lang', language);
    if (query) url.searchParams.set('q', query);
    if (category !== 'all') url.searchParams.set('category', category);
    if (savedOnly) url.searchParams.set('view', 'saved');
    history.replaceState(null, '', url);
  }, [language, query, category, savedOnly]);
  useEffect(() => {
    const onPop = () => setState(initialState());
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) && !target.isContentEditable && !dialogRef.current?.open) { event.preventDefault(); searchRef.current?.focus(); }
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('popstate', onPop); window.removeEventListener('keydown', onKey); };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (aboutOpen && !dialog?.open) dialog?.showModal();
    else if (!aboutOpen && dialog?.open) dialog.close();
    document.body.style.overflow = aboutOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [aboutOpen]);

  function chooseCategory(id: string) { setState(previous => ({ ...previous, category: id })); setMenuOpen(false); }
  function navigate(saved: boolean) {
    setState(previous => ({ ...previous, savedOnly: saved, category: 'all', query: '' }));
    setMenuOpen(false);
    window.scrollTo({ top: saved ? document.getElementById('directory')?.offsetTop || 0 : 0, behavior: 'smooth' });
  }
  function toggleBookmark(id: string) {
    const existed = bookmarks.includes(id);
    const next = existed ? bookmarks.filter(value => value !== id) : [...bookmarks, id];
    setBookmarks(next);
    try { localStorage.setItem('ai-directory-bookmarks', JSON.stringify(next)); setToast(existed ? t.removedToast : t.savedToast); }
    catch { setToast(t.savedUnavailable); }
  }
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: t.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); setToast(t.copied); }
    } catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) setToast(t.shareFailed); }
  }

  return (
    <>
      <a href="#directory" className="skip-link">{t.skip}</a>
      <div className="app-shell">
        {menuOpen && <button className="menu-scrim" aria-label={t.close} onClick={() => setMenuOpen(false)} />}
        <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`} aria-label={t.explore}>
          <button className="brand" onClick={() => navigate(false)} aria-label={t.title}>
            <span className="brand-symbol" aria-hidden="true"><Sparkles size={27} /></span>
            <span className="brand-type" dir="ltr">AI<span>DIRECTORY</span></span>
          </button>
          <nav className="primary-nav">
            <button className={!savedOnly ? 'nav-item active' : 'nav-item'} onClick={() => navigate(false)}><Compass size={25} /><span>{t.explore}</span></button>
            <button className={savedOnly ? 'nav-item active' : 'nav-item'} onClick={() => navigate(true)}><Bookmark size={24} /><span>{t.saved}</span>{bookmarks.length > 0 && <span className="nav-count">{bookmarks.length}</span>}</button>
            <button className="nav-item" onClick={() => { setAboutOpen(true); setMenuOpen(false); }}><Info size={24} /><span>{t.about}</span></button>
          </nav>
          <div className="sidebar-categories">
            <p className="section-label">{t.categories}</p>
            {categories.map(item => { const Icon = icons[item.id]; return <button key={item.id} className={`sidebar-category ${category === item.id ? 'selected' : ''}`} onClick={() => chooseCategory(item.id)}><Icon size={19} /><span>{t[shortKeys[item.id as keyof typeof shortKeys]]}</span><span className="category-count">{item.count}</span></button>; })}
          </div>
          <button className="share-button" onClick={share}><Share2 size={19} />{t.share}</button>
          <div className="sidebar-footer"><span className="edition" dir="ltr">CURATED INTELLIGENCE / 2026</span><p>{t.independent}</p><span className="lights-out"><span />Lights out. Ideas on.</span></div>
        </aside>

        <main className="main-column" id="main-content">
          <header className="topbar">
            <button className="icon-button menu-toggle" aria-label={t.categories} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}><Menu size={22} /></button>
            <div className="topbar-title"><h1>{t.title}</h1><p>{t.subtitle}</p></div>
            <button className="language-button" onClick={() => setState(previous => ({ ...previous, language: language === 'ar' ? 'en' : 'ar' }))} aria-label={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}><Globe2 size={17} /><span>{language === 'ar' ? 'English' : 'العربية'}</span></button>
          </header>

          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><span className="orbit-spark"><Sparkles size={34} strokeWidth={1.2} /></span><span className="orbit-dot dot-one" /><span className="orbit-dot dot-two" /></div>
            <div className="hero-content"><p className="eyebrow"><span className="tiny-x" aria-hidden="true">𝕏</span>{t.curated}</p>
              <h2 id="hero-title">{t.heroOne}<br /><span>{t.heroTwo}</span></h2>
              <p className="hero-description">{t.intro}</p>
              <div className="hero-stats"><div><strong>76</strong><span>{t.accounts}</span></div><div><strong>06</strong><span>{t.fields}</span></div><div className="bilingual-stat"><Globe2 size={22} /><span>{t.languages}</span></div></div>
            </div>
          </section>

          <section id="directory" className="directory-section" aria-label={t.explore}>
            <div className="directory-tabs" role="tablist" aria-label={t.explore} onKeyDown={event => {
              if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
                event.preventDefault();
                const saved = event.key === 'Home' ? false : event.key === 'End' ? true : !savedOnly;
                setState(previous => ({ ...previous, savedOnly: saved }));
                document.getElementById(saved ? 'tab-saved' : 'tab-all')?.focus();
              }
            }}>
              <button role="tab" id="tab-all" tabIndex={savedOnly ? -1 : 0} aria-controls="account-results" aria-selected={!savedOnly} onClick={() => setState(previous => ({ ...previous, savedOnly: false }))}>{t.allAccounts}<span>76</span></button>
              <button role="tab" id="tab-saved" tabIndex={savedOnly ? 0 : -1} aria-controls="account-results" aria-selected={savedOnly} onClick={() => setState(previous => ({ ...previous, savedOnly: true }))}>{t.savedTab}{bookmarks.length > 0 && <span>{bookmarks.length}</span>}</button>
            </div>
            <div className="filter-panel">
              <div className="search-box"><Search size={21} aria-hidden="true" /><input ref={searchRef} value={query} onChange={event => setState(previous => ({ ...previous, query: event.target.value }))} type="search" placeholder={t.search} aria-label={t.search} autoComplete="off" />{query ? <button className="clear-search" onClick={() => { setState(previous => ({ ...previous, query: '' })); searchRef.current?.focus(); }} aria-label={t.clearSearch}><X size={17} /></button> : <kbd aria-hidden="true">/</kbd>}</div>
              <div className="category-filters" aria-label={t.categories}>
                <button className={category === 'all' ? 'filter-chip selected' : 'filter-chip'} aria-pressed={category === 'all'} onClick={() => chooseCategory('all')}>{t.all}</button>
                {categories.map(item => <button key={item.id} className={category === item.id ? 'filter-chip selected' : 'filter-chip'} aria-pressed={category === item.id} onClick={() => chooseCategory(item.id)}>{t[shortKeys[item.id as keyof typeof shortKeys]]}</button>)}
              </div>
            </div>
            <div className="results-bar"><p role="status" aria-live="polite" data-testid="result-count"><strong>{visible.length}</strong> {language === 'ar' ? `من 76 ${t.results}` : `${visible.length === 1 ? t.result : t.results} ${t.of} 76`}</p><div className="sort-control"><select aria-label={t.sort} value={sort} onChange={event => setSort(event.target.value)}><option value="original">{t.originalOrder}</option><option value="name">{t.nameOrder}</option></select><ChevronDown size={14} aria-hidden="true" /></div></div>
            <div id="account-results" role="tabpanel" aria-labelledby={savedOnly ? 'tab-saved' : 'tab-all'}>
              {visible.length ? visible.map(account => <AccountCard key={account.id} account={account} category={categories.find(item => item.id === account.category)!} language={language} saved={bookmarks.includes(account.id)} onBookmark={toggleBookmark} onCategory={chooseCategory} />)
                : <div className="empty-state">{savedOnly && !bookmarks.length ? <Bookmark size={38} /> : <Search size={38} />}<h3>{savedOnly && !bookmarks.length ? t.emptySavedTitle : t.emptyTitle}</h3><p>{savedOnly && !bookmarks.length ? t.emptySavedText : t.emptyText}</p><button className="reset-button" onClick={() => navigate(false)}>{t.reset}</button></div>}
            </div>
          </section>
          <footer className="main-footer"><Sparkles size={17} /><p>{t.footer}</p><button className="icon-button" aria-label={t.backTop} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={18} /></button></footer>
        </main>

        <aside className="discovery-column" aria-label={t.interest}>
          <div className="discovery-top"><span className="edition" dir="ltr">THE AI SHORTLIST</span><span className="tiny-x" aria-hidden="true">𝕏</span></div>
          <section className="discovery-box source-picks"><h2>{t.startHere}<Sparkles size={19} /></h2><p className="panel-subtitle">{t.recommended}</p>
            {accounts.slice(0, 3).map(account => <a key={account.id} className="source-pick" href={account.url} target="_blank" rel="noopener noreferrer"><Avatar account={account} language={language} small /><span><strong dir="auto">{account.name}</strong><span className="handle" dir="ltr">@{account.handle}</span></span><span className="source-pick-x" aria-hidden="true">𝕏</span></a>)}
          </section>
          <section className="discovery-box interests"><h2>{t.interest}</h2>{categories.map(item => { const Icon = icons[item.id]; return <button key={item.id} onClick={() => chooseCategory(item.id)} className={category === item.id ? 'interest-row chosen' : 'interest-row'}><span className={`interest-icon category-${item.id}`}><Icon size={19} /></span><span><strong>{t[shortKeys[item.id as keyof typeof shortKeys]]}</strong><small>{item.count} {t.results}</small></span><span className="interest-hash" aria-hidden="true">#</span></button>; })}</section>
          <section className="discovery-note"><Bot size={27} /><h2>{t.sourceTitle}</h2><p>{t.sourceText}</p><button onClick={() => setAboutOpen(true)}>{t.sourceLink}</button></section>
          <p className="discovery-footer">{t.independent}<br /><span dir="ltr">AI DIRECTORY © 2026</span></p>
        </aside>
      </div>

      <nav className="mobile-nav" aria-label={t.explore}><button className={!savedOnly ? 'active' : ''} onClick={() => navigate(false)} aria-label={t.explore}><Compass size={23} /><span>{t.explore}</span></button><button onClick={() => { document.getElementById('directory')?.scrollIntoView(); searchRef.current?.focus({ preventScroll: true }); }} aria-label={t.search}><Search size={23} /><span>{t.all}</span></button><button className={savedOnly ? 'active' : ''} onClick={() => navigate(true)} aria-label={t.saved}><Bookmark size={23} /><span>{t.saved}</span></button><button onClick={() => setAboutOpen(true)} aria-label={t.about}><Info size={23} /><span>{t.about}</span></button></nav>
      {toast && <div className="toast" role="status"><Check size={18} />{toast}</div>}
      <dialog ref={dialogRef} className="about-dialog" aria-labelledby="about-title" onClose={() => setAboutOpen(false)} onClick={event => { if (event.target === dialogRef.current) setAboutOpen(false); }}>
        <div className="dialog-content"><button className="icon-button dialog-close" onClick={() => setAboutOpen(false)} aria-label={t.close}><X size={22} /></button><span className="dialog-symbol"><Sparkles size={28} /></span><h2 id="about-title">{t.aboutHeading}</h2><p>{t.aboutBody}</p><div className="source-reference"><Building2 size={22} /><div><strong>{t.originalSource}</strong><span dir="ltr">X_AI_Directory_AR.pdf</span><small>{t.sourcePages}</small></div></div><h3>{t.imageHeading}</h3><p>{t.imageBody}</p><p className="image-stat"><strong>{verifiedCount}</strong> {t.verifiedImages} · <strong>{76 - verifiedCount}</strong> {t.unverifiedImages}</p><a className="text-link" href={`${import.meta.env.BASE_URL}profile-audit.json`} target="_blank" rel="noopener noreferrer">{t.audit}</a><h3>{t.privacyHeading}</h3><p>{t.privacyBody}</p><p className="affiliation">{t.affiliation}</p></div>
      </dialog>
    </>
  );
}
