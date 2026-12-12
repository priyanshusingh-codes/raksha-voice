# RAKSHA Voice (concept prototype)

Proposed disaster-safety companion for HackOdisha 6.0, Team Army Ants. **All shelters, alerts, distances, timestamps and contacts are sample/demo data.** Gnani track requirements and API access are **unverified**; no Gnani service is connected and the voice flow is a labeled mock. Not for real emergencies.

## Install and run
Requires Node.js 18+ and npm.
```
npm install
npm run dev        # open the printed local URL (usually http://localhost:5173)
npm run build && npm run preview   # production check
```

## Environment, APIs, permissions, dependencies
- Environment variables: **none**. API keys: **none**. External APIs called: **none**.
- Browser permissions: **microphone only if** you press "Use browser microphone" (optional; the app works without it).
- Dependencies: react, react-dom, vite, @vitejs/plugin-react (npm install needs network once; the app then runs with no network calls).

## Architecture
The app is a React recreation of the supplied Ashraya-style HTML prototype. `App.jsx` owns loading/offline/error state, warning simulation and language selection. UI components render the alert, block/panchayat shelter list, voice interaction, family check-in and helplines. `services/offline.js` simulates a data fetch and stores the last snapshot in localStorage. Voice follows `VoicePanel -> voice adapter -> assistant.answer() -> reply (+ optional browser speech)`.

| Implemented | Mocked / simulated |
|---|---|
| Block/panchayat shelter selection and distance sorting, accessibility display, loading/empty/error/offline states, localStorage cache with last-sync time, opt-in check-in flow, text and phrase fallback, optional browser speech APIs, English/Odia label toggle, simulated alert level | Network fetch (`fetchSnapshot` is a delay over demo data), alert issuer/source, shelter registry, voice ASR/TTS (mock adapter), intent understanding (keyword matching), check-in delivery (nothing is sent), offline mode (a toggle, not real connectivity). Odia coverage is partial and needs native review. |

## File-by-file: where to change things
- `src/data/demoData.js`: **shelter data, alert content, contacts** (model documented at top).
- `src/services/offline.js`: **alert source / data fetching** (replace `fetchSnapshot`) and **offline behavior** (cache). A real PWA needs a service worker (not included).
- `src/services/shelters.js`: search/filter logic.
- `src/services/checkin.js`: **family check-ins**. Real delivery needs a backend, consent storage, and a messaging provider.
- `src/services/voice.js`: **Gnani adapter**. Add `gnaniAdapter` (TODO inside) with the same `{listen, speak}` shape, via a backend proxy.
- `src/services/assistant.js`: reply logic (swap for real NLU; keep replies labeled non-official).
- `src/components/*` and `src/styles.css`: **UI and Ashraya-inspired mobile layout**. `App.jsx` holds connectivity/loading state, demo controls and language toggle.

## Manual demo script
1. Open the app: see the "Sample / demo alert: simulated" card with simulated issuer and placeholder source link.
2. In "Find your shelter", choose a sample block and gram panchayat. Shelter cards show sample distance, source, update time and accessibility status.
3. Open a shelter's details (source/updated/accessibility are shown on each card).
4. In "Ask RAKSHA", press "Try mock voice" (or a phrase, or type "nearest cyclone shelter"). The reply says it found a listed shelter 2.4 km away and to check district instructions, labeled non-official.
5. In Family check-in, tick opt-in, pick a contact, press "Record check-in". State: saved on this device only, nothing sent.
6. Tick "Simulate offline": a dashed "Cached information" banner shows the last-sync time and outdated warning. Tick "Simulate sync error" and untick offline to see the fallback; "Clear cache" + offline shows the empty state; sync error with no cache shows the error state with Retry.

## Known limitations / next steps before real-world use
- Verify the actual track problem statement and Gnani API access; implement a real adapter server-side.
- Real, authoritative alert and shelter feeds (with licensing, update cadence, and freshness checks); real geolocation and routing.
- Real offline support (service worker, app-shell caching) and tested low-bandwidth behavior.
- Real check-in delivery, consent, privacy, and abuse handling.
- Multilingual voice (e.g. Odia/Hindi), accessibility audit, field testing, and review by disaster-management authorities.
- Voice replies are keyword-matched demo text; never a source of official guidance.

## Verification status
Dependencies installed successfully using a project-local npm cache. `npm run build` passes. The development server starts and serves the app locally. The npm audit reported development-tool advisories in Vite/esbuild; production-only audit found no vulnerabilities. Visual and assistive-technology review remains to be done.
