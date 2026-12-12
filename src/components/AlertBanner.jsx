import { fmtTime } from '../services/offline.js';

export default function AlertBanner({ alert, warning = false, language = 'en' }) {
  const odia = language === 'or';
  return (
    <section className={`alert ${warning ? 'alert-warning' : ''}`} aria-labelledby="alert-h">
      <p className="tag">{odia ? 'ନମୁନା / ଡେମୋ ସତର୍କ ସୂଚନା: ସିମୁଲେଟେଡ୍' : `Sample / demo alert: simulated ${warning ? 'warning' : 'watch'} level`}</p>
      <h2 id="alert-h">{warning ? (odia ? 'ନମୁନା ବାତ୍ୟା ସତର୍କତା' : 'Sample cyclone warning') : alert.level}</h2>
      <p>{alert.headline}</p>
      <p className="small">{alert.body}</p>
      <p className="small">{odia ? 'ଜାରିକର୍ତ୍ତା' : 'Issuer'}: {alert.issuer} ({odia ? 'ସିମୁଲେଟେଡ୍' : 'simulated'}). {odia ? 'ଜାରି' : 'Issued'} {fmtTime(alert.issuedAt)} ({odia ? 'ନମୁନା ସମୟ' : 'sample time'}). <a href={alert.sourceUrl} target="_blank" rel="noreferrer">{odia ? 'ଉତ୍ସ ଲିଙ୍କ୍ (ପ୍ଲେସହୋଲ୍ଡର୍)' : 'Source link (placeholder)'}</a></p>
    </section>
  );
}
