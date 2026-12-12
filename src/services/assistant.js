// Keyword "intent" matching standing in for a real NLU. Replies are generated demo text,
// never official guidance. Everything is derived from the loaded (possibly cached) snapshot.
import { nearest, accessibilitySummary } from './shelters.js';

export function answer(text, { alert, shelters, fromCache }) {
  const t = text.toLowerCase();
  const stale = fromCache ? ' This is cached information and may be outdated.' : '';
  if (/shelter|nearest|safe place|where/.test(t)) {
    const type = /flood/.test(t) ? 'flood' : /cyclone/.test(t) ? 'cyclone' : 'all';
    const s = nearest(shelters, { type, accessibleOnly: /wheelchair|accessible/.test(t) });
    if (!s) return 'I could not find a listed shelter matching that in the sample data. Contact your district authority.';
    return `I found a listed shelter ${s.distanceKm} km away (${s.name}, sample data). ${accessibilitySummary(s.accessibility)} Check the latest district instructions before you leave.${stale}`;
  }
  if (/alert|warning|cyclone|flood|news/.test(t))
    return `Sample alert from ${alert.issuer}: ${alert.headline}. This is simulated, not a real warning. Follow your official district authority.${stale}`;
  if (/family|check|safe/.test(t)) return 'Open the Family check-in section and opt in to share your status. Nothing is sent in this demo.';
  return 'I can help with shelters, the sample alert, or family check-in. For emergencies, call your local emergency number.';
}
