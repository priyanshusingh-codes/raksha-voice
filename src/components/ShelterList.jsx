import { useMemo, useState } from 'react';
import { DDMP_SOURCE_URL } from '../data/kendraparaShelters.js';

const mapsDirections = (s) => {
  const destination = [s.village, s.panchayat, s.block, 'Kendrapara, Odisha, India'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
};

export default function ShelterList({ shelters, language = 'en' }) {
  const [block, setBlock] = useState('');
  const [panchayat, setPanchayat] = useState('');
  const labels = language === 'or'
    ? { title: 'ଆଶ୍ରୟସ୍ଥଳୀ ଖୋଜନ୍ତୁ', note: 'କେନ୍ଦ୍ରାପଡ଼ା ଜିଲ୍ଲା ଯୋଜନାରେ ଥିବା ତାଲିକା। ଏହି ଡକ୍ୟୁମେଣ୍ଟରେ GPS ସ୍ଥାନାଙ୍କ, ଦୂରତା କିମ୍ବା ବର୍ତ୍ତମାନ ଖୋଲା ଅଛି କି ନାହିଁ ତଥ୍ୟ ନାହିଁ।', block: 'ବ୍ଲକ୍', gp: 'ଗ୍ରାମ ପଞ୍ଚାୟତ', all: 'ସମସ୍ତ ପଞ୍ଚାୟତ', village: 'ଗ୍ରାମ', category: 'ଶ୍ରେଣୀ', directions: 'Google Maps ରେ ଦିଗ ଦେଖନ୍ତୁ', caution: 'Maps ସଠିକ୍ ସ୍ଥାନ ଚିହ୍ନଟ କରିଛି କି ଯାଞ୍ଚ କରନ୍ତୁ। ଯିବା ପୂର୍ବରୁ ସ୍ଥାନୀୟ ପ୍ରଶାସନଙ୍କଠାରୁ ଆଶ୍ରୟସ୍ଥଳୀ ଖୋଲା ଓ ବ୍ୟବହାରଯୋଗ୍ୟ କି ନିଶ୍ଚିତ କରନ୍ତୁ।', source: 'ଅଧିକୃତ ଉତ୍ସ: କେନ୍ଦ୍ରାପଡ଼ା DDMP 2025-26, ମୁଦ୍ରିତ ପୃଷ୍ଠା 81–89', empty: 'ଏହି ଚୟନ ପାଇଁ କୌଣସି ରେକର୍ଡ ନାହିଁ।' }
    : { title: 'Find a shelter', note: 'Locations listed in the Kendrapara district plan. The document does not provide GPS coordinates, distances, current opening status, or occupancy.', block: 'Block', gp: 'Gram Panchayat', all: 'All Gram Panchayats', village: 'Village', category: 'Listed type (MCS/MFS as shown in source)', directions: 'Get directions in Google Maps', caution: 'Check that Maps selected the correct place. Confirm locally that the shelter is open and usable before travelling.', source: 'Official source: Kendrapara DDMP 2025-26, printed pages 81–89', empty: 'No listed shelters match this selection.' };
  const blocks = useMemo(() => [...new Set(shelters.map((s) => s.block))].sort(), [shelters]);
  const selectedBlock = blocks.includes(block) ? block : blocks[0] || '';
  const inBlock = shelters.filter((s) => s.block === selectedBlock);
  const gps = [...new Set(inBlock.map((s) => s.panchayat))].sort();
  const selectedGp = panchayat === '' || !gps.includes(panchayat) ? '' : panchayat;
  const shown = inBlock.filter((s) => !selectedGp || s.panchayat === selectedGp);

  return (
    <section aria-labelledby="sh-h">
      <h2 id="sh-h">{labels.title} <span className="tag">{shelters.length} listed</span></h2>
      <p className="small">{labels.note}</p>
      <div className="row filters">
        <label className="grow">{labels.block}<select value={selectedBlock} onChange={(e) => { setBlock(e.target.value); setPanchayat(''); }}>
          {blocks.map((b) => <option key={b} value={b}>{b}</option>)}
        </select></label>
        <label className="grow">{labels.gp}<select value={selectedGp} onChange={(e) => setPanchayat(e.target.value)}>
          <option value="">{labels.all}</option>
          {gps.map((gp) => <option key={gp} value={gp}>{gp}</option>)}
        </select></label>
      </div>
      <ul className="shelter-list">
        {shown.map((s) => <li key={s.id} className="shelter-item"><div>
          <h3>{s.village} <span className="tag">{s.facilityType}</span></h3>
          <p className="small">{labels.gp}: <strong>{s.panchayat}</strong> · {labels.block}: <strong>{s.block}</strong></p>
          <p className="small">{labels.category}: <strong>{s.facilityType}</strong></p>
          <a className="btn" href={mapsDirections(s)} target="_blank" rel="noopener noreferrer">{labels.directions}</a>
          <p className="small">{labels.caution}</p>
          <p className="small">{labels.source} · <a href={`${DDMP_SOURCE_URL}#page=${s.sourcePrintPage + 5}`} target="_blank" rel="noopener noreferrer">View source PDF (PDF page {s.sourcePrintPage + 5})</a></p>
        </div></li>)}
        {shown.length === 0 && <li className="empty">{labels.empty}</li>}
      </ul>
    </section>
  );
}
