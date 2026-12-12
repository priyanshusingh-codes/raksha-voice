// "Backend" and cache. fetchSnapshot() simulates a network call over the demo data.
// The cache is plain localStorage written after each successful sync. This is NOT a
// service worker: reloading the page while truly offline will not load the app shell.
import { DEMO_ALERT, DEMO_SHELTERS } from '../data/demoData.js';

const KEY = 'raksha-demo-cache-v1';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// TODO: replace with real fetches (alert feed + shelter registry).
export async function fetchSnapshot({ simulateError = false } = {}) {
  await wait(800);
  if (simulateError) throw new Error('Simulated sync failure (demo toggle).');
  return { alert: DEMO_ALERT, shelters: DEMO_SHELTERS, syncedAt: new Date().toISOString() };
}

export function saveCache(snapshot) {
  try { localStorage.setItem(KEY, JSON.stringify(snapshot)); } catch { /* storage may be blocked */ }
}
export function loadCache() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
export const clearCache = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };
export const fmtTime = (iso) => (iso ? new Date(iso).toLocaleString() : 'unknown');
