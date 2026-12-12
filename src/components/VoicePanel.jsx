import { useState } from 'react';
import { gnaniAdapter } from '../services/voice.js';
import { answer as localAnswer } from '../services/assistant.js';

const PHRASES = ['Find a listed shelter', 'Can you find the nearest shelter?', 'What is the alert?'];

export default function VoicePanel({ snapshot, onShelterAsked }) {
  const [text, setText] = useState('');
  const [log, setLog] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [err, setErr] = useState('');

  async function replyTo(question) {
    try {
      const result = await gnaniAdapter.answer(question);
      return { reply: result.reply, source: result.model === 'raksha-safety-guard' ? 'Fixed safety reply' : 'Gnani Evon LLM' };
    } catch (error) {
      return { reply: localAnswer(question, snapshot), source: 'Local fallback', fallbackError: error.message };
    }
  }

  async function ask(question, { listen = false } = {}) {
    setBusy(true); setErr(''); setStatus('Getting a short reply…');
    try {
      const result = await replyTo(question);
      setLog({ heard: question, reply: result.reply, source: result.source });
      onShelterAsked?.(question);
      if (result.fallbackError) setErr(`Gnani LLM is unavailable; showing a local fallback. ${result.fallbackError}`);
      if (listen) {
        setStatus('Reading the reply with Gnani…');
        try { await gnaniAdapter.speak(result.reply); }
        catch (error) { setErr(`${error.message} You can still read the reply below.`); }
      }
    } catch (error) {
      setErr(error.message);
    } finally { setBusy(false); setStatus(''); }
  }

  async function listenWithGnani() {
    setBusy(true); setErr(''); setLog(null);
    try {
      const result = await gnaniAdapter.listen(setStatus);
      const reply = await replyTo(result.text);
      const language = result.detectedLanguage ? ` (detected ${result.detectedLanguage})` : '';
      setLog({ heard: result.text, reply: reply.reply, language, source: reply.source });
      onShelterAsked?.(result.text);
      if (reply.fallbackError) setErr(`Gnani LLM is unavailable; showing a local fallback. ${reply.fallbackError}`);
      setStatus('Reading the reply with Gnani…');
      try { await gnaniAdapter.speak(reply.reply); }
      catch (error) { setErr(`${error.message} You can still read the reply below.`); }
    } catch (error) {
      setErr(`${error.message} You can still use a suggested phrase or type your question.`);
    } finally { setBusy(false); setStatus(''); }
  }

  async function speakReply() {
    if (!log?.reply) return;
    setBusy(true); setErr('');
    try { await gnaniAdapter.speak(log.reply); }
    catch (error) { setErr(error.message); }
    finally { setBusy(false); }
  }

  return (
    <section aria-labelledby="v-h">
      <h2 id="v-h">Ask RAKSHA</h2>
      <p className="small">Gnani.ai provides speech recognition, the Evon LLM, and English speech output when API keys are configured. Short recordings and your question are sent to Gnani for processing. The LLM can use the listed Kendrapara records, but cannot verify nearest, open, or accessible shelters. Replies are not official guidance. Odia speech is not in Gnani’s current supported language list.</p>
      <div className="row">
        <button onClick={listenWithGnani} disabled={busy}>{busy ? (status || 'Working with Gnani…') : 'Speak with Gnani'}</button>
      </div>
      {status && <p role="status" className="small">{status}</p>}
      <div className="row">{PHRASES.map((phrase) => <button key={phrase} className="chip" onClick={() => ask(phrase)} disabled={busy}>{phrase}</button>)}</div>
      <form className="row" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { ask(text); setText(''); } }}>
        <label className="grow">Type a question<input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. list shelters in a block" /></label>
        <button type="submit" disabled={busy}>Ask</button>
      </form>
      {err && <p role="alert" className="error">{err}</p>}
      <div aria-live="polite">
        {log && <div className="reply"><p className="small">You: {log.heard}{log.language}</p><p>{log.reply}</p><p className="tag">{log.source}; not official guidance</p><div><button className="ghost" onClick={speakReply} disabled={busy}>Listen to reply with Gnani</button></div></div>}
      </div>
    </section>
  );
}
