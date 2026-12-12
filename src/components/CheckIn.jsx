import { useState } from 'react';
import { DEMO_CONTACTS } from '../data/demoData.js';
import { sendCheckIn, CHECKIN_STATE_TEXT } from '../services/checkin.js';
import { fmtTime } from '../services/offline.js';

const MESSAGES = ["I'm safe at home", "I'm at a shelter", 'I need help'];

export default function CheckIn({ online }) {
  const [optIn, setOptIn] = useState(false);
  const [picked, setPicked] = useState([]);
  const [message, setMessage] = useState(MESSAGES[0]);
  const [pending, setPending] = useState(false);
  const [history, setHistory] = useState([]);
  const toggle = (c) => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));

  async function submit() {
    setPending(true);
    const r = await sendCheckIn({ contacts: picked, message, online });
    setHistory((h) => [r, ...h]); setPending(false);
  }
  return (
    <section aria-labelledby="c-h">
      <h2 id="c-h">Family check-in</h2>
      <label><input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} /> I opt in to share my check-in with the contacts I select (demo, local only).</label>
      <fieldset disabled={!optIn}>
        <legend>Sample contacts</legend>
        {DEMO_CONTACTS.map((c) => (
          <label key={c.id}><input type="checkbox" checked={picked.includes(c)} onChange={() => toggle(c)} /> {c.name}</label>
        ))}
        <label>Status <select value={message} onChange={(e) => setMessage(e.target.value)}>{MESSAGES.map((m) => <option key={m}>{m}</option>)}</select></label>
        {message === 'I need help' && <p className="error">This app cannot call for help. Call your local emergency number.</p>}
        <button onClick={submit} disabled={pending || picked.length === 0}>{pending ? 'Sending…' : 'Record check-in'}</button>
      </fieldset>
      {!optIn && <p className="small">Check the box above to enable check-ins.</p>}
      {history.length === 0 ? <p className="empty">No check-ins yet.</p> : (
        <ul className="cards">{history.map((h) => (
          <li key={h.id} className="card"><p>"{h.message}" to {h.to.join(', ')}</p>
            <p className="small">{fmtTime(h.at)}. <strong>{CHECKIN_STATE_TEXT[h.state]}</strong></p></li>))}
        </ul>)}
    </section>
  );
}
