import { useMemo, useState } from 'react';
import { accessibilitySummary } from '../services/shelters.js';
import { fmtTime } from '../services/offline.js';

export default function ShelterList({ shelters, language = 'en' }) {
  const [block, setBlock] = useState('');
  const [panchayat, setPanchayat] = useState('');
  const labels = language === 'or'
    ? { title: 'ଆପଣଙ୍କ ଆଶ୍ରୟସ୍ଥଳୀ ଖୋଜନ୍ତୁ', note: 'ସମସ୍ତ ରେକର୍ଡ ନମୁନା ତଥ୍ୟ। ଦୂରତା ଆପଣଙ୍କ ଅବସ୍ଥାନରୁ ମାପାଯାଇନାହିଁ।', block: 'ବ୍ଲକ୍', gp: 'ଗ୍ରାମ ପଞ୍ଚାୟତ', here: 'ଆପଣଙ୍କ ପଞ୍ଚାୟତରେ', elsewhere: 'ବ୍ଲକର ଅନ୍ୟ ସ୍ଥାନରେ', cyclone: 'ବାତ୍ୟା ଆଶ୍ରୟସ୍ଥଳୀ', flood: 'ବନ୍ୟା ଆଶ୍ରୟସ୍ଥଳୀ', wheelchair: 'ହ୍ୱିଲଚେୟାର୍ ପ୍ରବେଶ', yes: 'ହଁ', no: 'ନା', unknown: 'ତାଲିକାଭୁକ୍ତ ନୁହେଁ', updated: 'ଅପଡେଟ୍', source: 'ଉତ୍ସ', sample: 'ନମୁନା', empty: 'ଏହି ନମୁନା ତଥ୍ୟରେ କୌଣସି ଆଶ୍ରୟସ୍ଥଳୀ ନାହିଁ।' }
    : { title: 'Find your shelter', note: 'Sample/demo records. Distances are sample values, not measured from your location.', block: 'Block', gp: 'Gram Panchayat', here: 'In your panchayat', elsewhere: 'Elsewhere in your block', cyclone: 'Cyclone shelter', flood: 'Flood shelter', wheelchair: 'Wheelchair access', yes: 'yes', no: 'no', unknown: 'not listed', updated: 'Updated', source: 'Source', sample: 'sample', empty: 'No listed shelters match these selections in the sample data.' };
  const blocks = useMemo(() => [...new Set(shelters.map((s) => s.block || 'Sample Block A'))].sort(), [shelters]);
  const selectedBlock = blocks.includes(block) ? block : blocks[0] || '';
  const inBlock = shelters.filter((s) => (s.block || 'Sample Block A') === selectedBlock);
  const gps = [...new Set(inBlock.map((s) => s.panchayat || 'Sample GP 1'))].sort();
  const selectedGp = gps.includes(panchayat) ? panchayat : gps[0] || '';
  const local = inBlock.filter((s) => (s.panchayat || 'Sample GP 1') === selectedGp).sort((a, b) => a.distanceKm - b.distanceKm);
  const nearby = inBlock.filter((s) => (s.panchayat || 'Sample GP 1') !== selectedGp).sort((a, b) => a.distanceKm - b.distanceKm);

  const shelter = (s) => {
    const access = s.accessibility?.wheelchairAccess;
    const accessText = access === true ? labels.yes : access === false ? labels.no : labels.unknown;
    return <li key={s.id} className="shelter-item"><div>
      <h3>{s.name} <span className="tag">{labels.sample}</span></h3>
      <p><span className="tag">{labels[s.type] || s.type}</span> · <strong>{s.distanceKm} km</strong> ({labels.sample})</p>
      <p className="small">{s.address}</p>
      <p className="small">{labels.wheelchair}: {accessText}{s.accessibility?.notes ? ` (${s.accessibility.notes})` : ''}</p>
      <p className="small">{labels.source}: {s.source} (simulated) · {labels.updated} {fmtTime(s.updatedAt)} ({labels.sample}) · <a href={s.sourceUrl} target="_blank" rel="noreferrer">Source link (placeholder)</a></p>
    </div></li>;
  };

  return (
    <section aria-labelledby="sh-h">
      <h2 id="sh-h">{labels.title}</h2>
      <p className="small">{labels.note}</p>
      <div className="row filters">
        <label className="grow">{labels.block}<select value={selectedBlock} onChange={(e) => { setBlock(e.target.value); setPanchayat(''); }}>
          {blocks.map((b) => <option key={b} value={b}>{b}</option>)}
        </select></label>
        <label className="grow">{labels.gp}<select value={selectedGp} onChange={(e) => setPanchayat(e.target.value)}>
          {gps.map((gp) => <option key={gp} value={gp}>{gp}</option>)}
        </select></label>
      </div>
      <ul className="shelter-list">
        <li className="group-label">{labels.here}</li>
        {local.length ? local.map(shelter) : <li className="empty">—</li>}
        {nearby.length > 0 && <><li className="group-label">{labels.elsewhere}</li>{nearby.map(shelter)}</>}
        {inBlock.length === 0 && <li className="empty">{labels.empty}</li>}
      </ul>
    </section>
  );
}
