# RAKSHA Voice (proposed concept prototype)

Proposed disaster-safety companion for HackOdisha 6.0, Team Army Ants. This prototype includes **117 shelter location records** transcribed from the Kendrapara District Disaster Management Plan 2025-26, printed pages 81-89. The plan gives village, Gram Panchayat, block, and MCS/MFS category; it does **not** provide GPS coordinates, distances, current opening status, occupancy, or accessibility. Shelter names and locations are for reference and must be confirmed locally. The alert, voice response, and family check-in are simulated. Gnani track requirements and API access are unverified; no Gnani service is connected. Not for real emergencies.

## Install and run
Requires Node.js 18+ and npm.

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Shelter list and Google Maps
- Shelter data is stored in `src/data/kendraparaShelters.js`, sourced from the official DDMP PDF linked in the interface.
- The list can be filtered by block and Gram Panchayat.
- “Get directions in Google Maps” opens a Maps directions URL with the village, Gram Panchayat, block, and Kendrapara, Odisha as the destination text. It needs no Maps API key.
- Maps resolves the text to a place, so its result may be ambiguous or point to a village center rather than the shelter entrance. The plan provides no coordinates. Users must check the selected place and confirm that the shelter is open and usable with local authorities before travel.
- The UI intentionally does not claim a shelter is nearest, open, accessible, or available. It omits committee names and phone numbers from the PDF.

## Environment, APIs, permissions, dependencies
- Environment variables: none. API keys: none. The directions action opens Google Maps; it does not embed a live map or query a Maps API.
- Browser permissions: microphone only if the user presses “Use browser microphone” (optional).
- Dependencies: React, React DOM, Vite, and the React Vite plugin. Network access is needed once to install packages; the app itself does not fetch an alert or shelter feed.

## Architecture
`App.jsx` owns loading/offline/error state, warning simulation and language selection. `ShelterList.jsx` renders the cited district-plan records and directions links. `services/offline.js` simulates a fetch and stores the last snapshot in localStorage. Voice follows `VoicePanel -> mock voice adapter -> assistant.answer()`; family check-in records locally and sends nothing.

| Implemented | Mocked / simulated |
|---|---|
| 117 district-plan shelter locality records; block/GP filters; Google Maps directions links; official PDF source attribution; loading/empty/error/offline states; localStorage cache; opt-in local check-in; text and phrase fallback; optional browser speech; English/Odia label toggle | Alert issuer/content and warning state; network sync; voice ASR/TTS and intent understanding; check-in delivery; offline toggle. There is no service worker or hard-reload offline support. |

## Manual demo
1. Open the app and note the simulated alert and concept limitations.
2. Choose a block and optionally a Gram Panchayat; inspect a village and its MCS/MFS source category.
3. Click “Get directions in Google Maps”. Check the selected destination because the plan contains no coordinates.
4. Ask the voice panel about the nearest shelter; the response explains why nearest cannot be calculated and directs the user to the list.
5. Use the family check-in flow; it stores locally and sends nothing.
6. Toggle offline to see the cached banner. The app shell itself will not load after a hard reload without network.

## Before real-world use
Verify source data and updates with district authorities; obtain precise facility coordinates and current availability; implement official alert feeds, real offline/PWA support, secure consented check-in delivery, a server-side Gnani adapter if access is confirmed, and field testing with disaster-management and accessibility reviewers. Voice replies are generated demo text, never official guidance.

## Verification
`npm run build` is the project build check. Visual and field review are still required.
