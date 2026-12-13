import { useEffect, useState } from 'react';
import AlertBanner from './components/AlertBanner.jsx';
import ShelterList from './components/ShelterList.jsx';
import VoicePanel from './components/VoicePanel.jsx';
import CheckIn from './components/CheckIn.jsx';
import { fetchSnapshot, saveCache, loadCache, clearCache, fmtTime } from './services/offline.js';

const COPY = {
  en: {
    lang: 'ଓଡ଼ିଆ', online: 'Online (simulated)', offline: 'Offline (simulated)',
    concept: 'Proposed concept prototype for HackOdisha 6.0, Team Army Ants. Shelter locations are transcribed from Kendrapara DDMP 2025-26; alerts and check-ins are simulated. Gnani speech, LLM replies, and voice output are integrated but need server API key(s). No GPS coordinates or live shelter status are available. Gnani track requirements remain unverified. Not for real emergencies.',
    simulateOffline: 'Simulate offline', simulateError: 'Simulate sync error', warning: 'Simulate warning level', watch: 'Back to watch level', clear: 'Clear cache',
    loading: 'Loading shelter list and demo alert…', retry: 'Retry', noCache: 'You are offline and nothing is cached yet. Go online once to sync sample data, then switch offline again.',
    sync: 'Interface data loaded at', sample: 'Shelter locations are from the district plan; alert is simulated.', cached: 'Cached information', mayBeOld: 'It may be outdated. Reconnect and check official sources.',
    emergency: 'Emergency', control: 'District control room', district: 'Add your district number here',
    footer: 'Offline limit: this demo caches data in localStorage but has no service worker, so a hard reload without network will not load the app. Gnani services need server API key(s); check-in delivery is mocked.',
  },
  or: {
    lang: 'English', online: 'ଅନଲାଇନ୍ (ସିମୁଲେଟେଡ୍)', offline: 'ଅଫଲାଇନ୍ (ସିମୁଲେଟେଡ୍)',
    concept: 'ହ୍ୟାକଓଡିଶା ୬.୦, ଟିମ୍ ଆର୍ମି ଆଣ୍ଟସ୍ ପାଇଁ ପ୍ରସ୍ତାବିତ ଧାରଣା ପ୍ରୋଟୋଟାଇପ୍। ଆଶ୍ରୟସ୍ଥଳୀ ସ୍ଥାନ DDMP 2025-26 ରୁ; ସତର୍କ ସୂଚନା ଓ ଚେକ୍-ଇନ୍ ଡେମୋ। Gnani ଭଏସ୍ ଓ LLM ପାଇଁ ସର୍ଭର API କି ଆବଶ୍ୟକ। GPS କିମ୍ବା ସଜୀବ ଆଶ୍ରୟସ୍ଥଳୀ ସ୍ଥିତି ନାହିଁ।',
    simulateOffline: 'ଅଫଲାଇନ୍ ଡେମୋ', simulateError: 'ସିଙ୍କ୍ ତ୍ରୁଟି ଡେମୋ', warning: 'ସତର୍କ ସ୍ତର ଡେମୋ', watch: 'ୱାଚ୍ ସ୍ତରକୁ ଫେରନ୍ତୁ', clear: 'କ୍ୟାଶ୍ ହଟାନ୍ତୁ',
    loading: 'ଆଶ୍ରୟସ୍ଥଳୀ ତାଲିକା ଓ ଡେମୋ ସତର୍କ ସୂଚନା ଲୋଡ୍ ହେଉଛି…', retry: 'ପୁଣି ଚେଷ୍ଟା', noCache: 'ଅଫଲାଇନ୍ ଅଛନ୍ତି ଏବଂ କ୍ୟାଶ୍ ନାହିଁ। ପ୍ରଥମେ ଅନଲାଇନ୍ ହୋଇ ସିଙ୍କ୍ କରନ୍ତୁ।',
    sync: 'ଇଣ୍ଟରଫେସ୍ ତଥ୍ୟ ଲୋଡ୍ ହୋଇଛି', sample: 'ଆଶ୍ରୟସ୍ଥଳୀ ତଥ୍ୟ ଜିଲ୍ଲା ଯୋଜନାରୁ; ସତର୍କ ସୂଚନା ଡେମୋ।', cached: 'କ୍ୟାଶ୍ ତଥ୍ୟ', mayBeOld: 'ଏହା ପୁରୁଣା ହୋଇପାରେ। ପ୍ରକୃତ ଉତ୍ସ ଯାଞ୍ଚ କରନ୍ତୁ.',
    emergency: 'ଜରୁରୀକାଳୀନ', control: 'ଜିଲ୍ଲା ନିୟନ୍ତ୍ରଣ କକ୍ଷ', district: 'ଏଠାରେ ଜିଲ୍ଲା ନମ୍ବର ଯୋଡନ୍ତୁ',
    footer: 'ଅଫଲାଇନ୍ ସୀମା: ଡେମୋ localStorage ରେ ତଥ୍ୟ କ୍ୟାଶ୍ କରେ, କିନ୍ତୁ service worker ନାହିଁ। ନେଟୱର୍କ ବିନା ପୁଣି ଲୋଡ୍ ହେବ ନାହିଁ।',
  },
};

export default function App() {
  const [online, setOnline] = useState(true);
  const [failSync, setFailSync] = useState(false);
  const [warning, setWarning] = useState(false);
  const [lang, setLang] = useState('en');
  const [state, setState] = useState({ status: 'loading', snapshot: null, fromCache: false, error: '' });
  const [reloadKey, setReloadKey] = useState(0);
  const c = COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    let live = true;
    const cached = loadCache();
    if (!online) {
      setState(cached ? { status: 'ready', snapshot: cached, fromCache: true, error: '' } : { status: 'empty', snapshot: null, fromCache: false, error: '' });
      return () => { live = false; };
    }
    setState((s) => ({ ...s, status: 'loading' }));
    fetchSnapshot({ simulateError: failSync })
      .then((snap) => { if (!live) return; saveCache(snap); setState({ status: 'ready', snapshot: snap, fromCache: false, error: '' }); })
      .catch((e) => { if (!live) return; setState(cached ? { status: 'ready', snapshot: cached, fromCache: true, error: e.message } : { status: 'error', snapshot: null, fromCache: false, error: e.message }); });
    return () => { live = false; };
  }, [online, failSync, reloadKey]);

  const { status, snapshot, fromCache, error } = state;
  return (
    <main>
      <header className="app-header">
        <div className="brand-row"><h1>RAKSHA</h1><span className={`pill ${online ? 'ok' : 'off'}`}>{c[online ? 'online' : 'offline']}</span><button className="language" onClick={() => setLang(lang === 'en' ? 'or' : 'en')}>{c.lang}</button></div>
        <p className="note">{c.concept}</p>
      </header>

      <section className="demo" aria-label="Demo controls">
        <button className={warning ? 'warn-control active' : 'warn-control'} onClick={() => setWarning((v) => !v)}>{c[warning ? 'watch' : 'warning']}</button>
        <label><input type="checkbox" checked={!online} onChange={(e) => setOnline(!e.target.checked)} /> {c.simulateOffline}</label>
        <label><input type="checkbox" checked={failSync} onChange={(e) => setFailSync(e.target.checked)} /> {c.simulateError}</label>
        <button className="ghost" onClick={() => { clearCache(); setReloadKey((k) => k + 1); }}>{c.clear}</button>
      </section>

      <div className="app-grid">
        <div className="primary-column">
          {status === 'loading' && <p role="status" className="loading">{c.loading}</p>}
          {status === 'error' && <div role="alert" className="error box"><p>{error}</p><button onClick={() => setReloadKey((k) => k + 1)}>{c.retry}</button></div>}
          {status === 'empty' && <div className="empty box"><p>{c.noCache}</p></div>}

          {status === 'ready' && <>
            {fromCache && <div role="status" className="cached box"><strong>{c.cached}</strong>: {fmtTime(snapshot.syncedAt)}. {c.mayBeOld} {error && `Sync failed (${error}); showing cached copy.`}</div>}
            {!fromCache && <p className="small sync-note">{c.sync} {fmtTime(snapshot.syncedAt)}. {c.sample}</p>}
            <div className={fromCache ? 'cachedwrap' : 'safety-content'}>
              <AlertBanner alert={snapshot.alert} warning={warning} language={lang} />
              <ShelterList shelters={snapshot.shelters} language={lang} />
            </div>
          </>}
        </div>

        <aside className="secondary-column">
          {status === 'ready' && <VoicePanel snapshot={{ alert: snapshot.alert, shelters: snapshot.shelters, fromCache }} />}
          <CheckIn online={online} />
          <section aria-labelledby="helplines-title" className="helplines">
            <h2 id="helplines-title">{c.emergency} / {lang === 'en' ? 'Helplines' : 'ହେଲ୍ପଲାଇନ୍'}</h2>
            <ul><li><span>{lang === 'en' ? 'Emergency' : 'ଜରୁରୀକାଳୀନ'}</span><a className="btn" href="tel:112">112</a></li><li><span>{c.control}</span><small>{c.district}</small></li></ul>
          </section>
        </aside>
      </div>
      <footer className="small">{c.footer}</footer>
    </main>
  );
}
