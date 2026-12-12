// Keyword "intent" matching standing in for a real NLU. Replies are generated demo text,
// never official guidance. Shelter locations come from the cited district plan.
export function answer(text, { alert, fromCache }) {
  const t = text.toLowerCase();
  const stale = fromCache ? ' The cached interface data may be outdated.' : '';
  if (/shelter|nearest|safe place|where/.test(t)) {
    return `The Kendrapara district plan lists shelters by village, Gram Panchayat, and block. I cannot determine which is nearest because the document has no coordinates. Choose your block in the shelter list and open its Google Maps directions. Confirm the place and current availability locally before travelling.${stale}`;
  }
  if (/alert|warning|cyclone|flood|news/.test(t))
    return `Sample alert from ${alert.issuer}: ${alert.headline}. This is simulated, not a real warning. Follow your official district authority.${stale}`;
  if (/family|check|safe/.test(t)) return 'Open the Family check-in section and opt in to share your status. Nothing is sent in this demo.';
  return 'I can help you find listed shelters, read the sample alert, or use family check-in. For emergencies, call your local emergency number.';
}
