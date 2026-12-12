import { useMemo, useState } from 'react';
import { mockAdapter, createBrowserAdapter } from '../services/voice.js';
import { answer } from '../services/assistant.js';

const PHRASES = ['Find the nearest cyclone shelter', 'Nearest wheelchair accessible shelter', 'What is the alert?'];

export default function VoicePanel({ snapshot, onShelterAsked }) {
  const browser = useMemo(() => createBrowserAdapter(), []);
  const [text, setText] = useState('');
  const [log, setLog] = useState(null); // { heard, reply }
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  function ask(q, adapter) {
    const reply = answer(q, snapshot);
    setLog({ heard: q, reply });
    setErr('');
    onShelterAsked?.(q);
    if (adapter?.canSpeak) adapter.speak(reply);
  }
  async function listen(adapter) {
    setBusy(true); setErr('');
    try { ask(await adapter.listen(), adapter); }
    catch (e) { setErr(`${e.message} Use a suggested phrase or type below.`); }
    finally { setBusy(false); }
  }
  return (
    <section aria-labelledby="v-h">
      <h2 id="v-h">Ask RAKSHA</h2>
      <p className="small">Voice is a <strong>mock adapter</strong>. Not connected to Gnani or any service. Replies are generated demo text, not official guidance.</p>
      <div className="row">
        <button onClick={() => listen(mockAdapter)} disabled={busy}>{busy ? 'Listening (mock)…' : 'Try mock voice'}</button>
        {browser?.canListen && <button className="ghost" onClick={() => listen(browser)} disabled={busy}>Use browser microphone</button>}
      </div>
      {!browser?.canListen && <p className="small">Browser speech recognition is unavailable here. Use mock voice, a phrase, or type.</p>}
      <div className="row">{PHRASES.map((p) => <button key={p} className="chip" onClick={() => ask(p, browser)}>{p}</button>)}</div>
      <form className="row" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { ask(text, browser); setText(''); } }}>
        <label className="grow">Type a question<input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. nearest flood shelter" /></label>
        <button type="submit">Ask</button>
      </form>
      {err && <p role="alert" className="error">{err}</p>}
      <div aria-live="polite">
        {log && <div className="reply"><p className="small">You: {log.heard}</p><p>{log.reply}</p><p className="tag">Generated demo reply, not official guidance</p></div>}
      </div>
    </section>
  );
}
