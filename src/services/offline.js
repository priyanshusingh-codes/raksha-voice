// "Backend" and cache. fetchSnapshot() simulates a network call over the demo data.
// The cache is plain localStorage written after each successful sync. This is NOT a
// service worker: reloading the page while truly offline will not load the app shell.
import { DEMO_ALERT } from '../data/demoData.js';
import { DDMP_SHELTERS } from '../data/kendraparaShelters.js';

const KEY = 'raksha-ddmp-cache-v2';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Shelter locations come from the static DDMP dataset; alerts remain simulated.
export async function fetchSnapshot({ simulateError = false } = {}) {
  await wait(800);
  if (simulateError) throw new Error('Simulated sync failure (demo toggle).');
  return { alert: DEMO_ALERT, shelters: DDMP_SHELTERS, syncedAt: new Date().toISOString() };
}

export function saveCache(snapshot) {
  try { localStorage.setItem(KEY, JSON.stringify(snapshot)); } catch { /* storage may be blocked */ }
}
export function loadCache() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
export const clearCache = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };
export const fmtTime = (iso) => (iso ? new Date(iso).toLocaleString() : 'unknown');
