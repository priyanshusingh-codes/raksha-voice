# RAKSHA Voice (proposed concept prototype)

Proposed disaster-safety companion for HackOdisha 6.0, Team Army Ants. This prototype includes **117 shelter location records** transcribed from the Kendrapara District Disaster Management Plan 2025-26, printed pages 81-89. The plan gives village, Gram Panchayat, block, and MCS/MFS category; it does **not** provide GPS coordinates, distances, current opening status, occupancy, or accessibility. Shelter names and locations are for reference and must be confirmed locally. The alert and family check-in are simulated. The Gnani integration uses current STT, TTS, and LLM APIs through server-side endpoints, but will work only after API key(s) are configured. Gnani track requirements remain unverified. Not for real emergencies.

## Run locally
Requires Node.js 18+ and npm.

```sh
npm install
cp .env.example .env.local
# Put your own Gnani API key in .env.local; never commit this file.
npm run dev
npm run build
npm run preview
```

The Vite dev server also serves `/api/gnani/transcribe`, `/api/gnani/answer`, and `/api/gnani/speak` through local server middleware. For Vercel, those endpoints are deployed as serverless functions under `api/gnani/`.

## Configure Gnani
1. Create one or up to three API keys in the [Gnani API dashboard](https://app.gnani.ai). One shared key is enough; separate keys are supported for STT, TTS, and LLM.
2. For local testing, put a shared key in `.env.local` as `GNANI_API_KEY=...`, or use `GNANI_STT_API_KEY`, `GNANI_TTS_API_KEY`, and `GNANI_LLM_API_KEY` separately.
3. For Vercel, open **Project → Settings → Environment Variables**, add the shared key or the separate service key(s) for Preview and Production, save, and redeploy.
4. Do not put keys in a `VITE_` variable or frontend source; server endpoints add `X-API-Key-ID` when contacting Gnani.

The prototype records up to 8 seconds of microphone audio, converts it to a small mono WAV file, and sends it to Gnani Prisma v3.0 for transcription. Gnani Evon v3.5 answers general questions using the district-plan locality list and prototype facts; Gnani Timbre v3.0 can read the reply aloud in English. Fixed server-side guardrails answer nearest/current availability/emergency questions without using the LLM. The LLM can still make mistakes and is not official safety guidance. Browser permission is requested only after selecting **Speak with Gnani**. If credentials are missing or Gnani rejects the request, typed questions and suggested phrases continue to work.

**Language limit:** current Gnani speech documentation lists ten Indian languages for STT/TTS and does not list Odia. This prototype uses automatic detection for STT and English (`en-IN`) for speech output. Odia speech recognition/output is not available through this integration; translated labels in the UI do not change that.

## Shelter list and Google Maps
- Shelter data is stored in `src/data/kendraparaShelters.js`, sourced from the official DDMP PDF linked in the interface.
- The list can be filtered by block and Gram Panchayat.
- “Get directions in Google Maps” opens a Maps directions URL with the village, Gram Panchayat, block, and Kendrapara, Odisha as the destination text. It needs no Maps API key.
- Maps resolves the text to a place, so its result may be ambiguous or point to a village center rather than the shelter entrance. The plan provides no coordinates. Users must check the selected place and confirm that the shelter is open and usable with local authorities before travel.
- The UI intentionally does not claim a shelter is nearest, open, accessible, or available. It omits committee names and phone numbers from the PDF.

## Environment, APIs, and security
- Secret environment variables: `GNANI_API_KEY` (shared key) or `GNANI_STT_API_KEY`, `GNANI_TTS_API_KEY`, and `GNANI_LLM_API_KEY` (service-specific keys), all server only. No API key is included in the repository or browser bundle.
- Gnani endpoints called by server code: `https://api.vachana.ai/stt/v3`, `https://api.vachana.ai/api/v1/tts/inference`, and `https://api.vachana.ai/v1/chat/completions` (model `evon-v3.5`).
- API routes check same-origin browser requests, cap audio/text sizes, and apply a small in-memory per-IP demo rate limit. The in-memory limit is best-effort and does not replace a production rate-limit service or user authentication. Vercel functions are configured for up to 60 seconds; actual plan and account settings still apply. Set quotas and usage alerts in the Gnani account before sharing publicly.
- Dependencies: React, React DOM, Vite, and the React Vite plugin. No additional npm packages are required for the Gnani integration.

## Architecture
`App.jsx` owns loading/offline/error state, warning simulation and language selection. `ShelterList.jsx` renders the cited district-plan records and directions links. `services/offline.js` simulates a fetch and stores the last snapshot in localStorage. The voice UI sends a short recording to `api/gnani/transcribe.js`, asks `api/gnani/answer.js` for a guarded LLM reply (or a fixed safety response), and can send its reply to `api/gnani/speak.js`. `server/gnaniShared.js` keeps common request validation and rate limiting. Family check-in records locally and sends nothing.

| Implemented | Mocked / simulated |
|---|---|
| 117 district-plan shelter locality records; block/GP filters; Google Maps directions; Gnani STT/TTS/LLM server integration; fixed local safety responses; loading/empty/error/offline states; localStorage cache; opt-in local check-in | Alert issuer/content and warning state; network sync; family check-in delivery; offline toggle. There is no service worker or hard-reload offline support. |

## Manual demo
1. Configure the shared `GNANI_API_KEY` or separate service keys and run `npm run dev`.
2. Select **Speak with Gnani**, grant microphone permission, and speak briefly in a supported language. A short recording is sent to Gnani; the transcript appears with a Gnani LLM reply or a fixed safety response.
3. Use **Listen to reply with Gnani** to request English speech output. Typing and suggested phrases work without the key.
4. Choose a shelter block and Gram Panchayat, then click **Get directions in Google Maps**. Check the selected destination because the plan contains no coordinates.
5. Use the family check-in flow; it stores locally and sends nothing.
6. Toggle offline to see the cached banner. The app shell itself will not load after a hard reload without network.

## Before real-world use
Verify source data and updates with district authorities; obtain precise facility coordinates and current availability; implement official alert feeds, real offline/PWA support, secure consented check-in delivery, and field testing with disaster-management and accessibility reviewers. Confirm Gnani access, limits, billing, supported language needs, and the HackOdisha track requirements. Voice replies are not official guidance.
