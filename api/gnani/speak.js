import { authorizeSameOrigin, checkDemoRateLimit, getGnaniKey, readJson, sendJson } from '../../server/gnaniShared.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Use POST.' });
  try {
    authorizeSameOrigin(req);
    checkDemoRateLimit(req);
    const apiKey = getGnaniKey(req, 'tts');
    if (!apiKey) return sendJson(res, 503, { error: 'Gnani is not configured on the server yet. Add a Gnani API key in Vercel project settings.' });

    const { text } = await readJson(req, 10_000);
    if (typeof text !== 'string' || !text.trim() || text.length > 2_048) return sendJson(res, 400, { error: 'Speech text must be between 1 and 2,048 characters.' });
    const upstream = await fetch('https://api.vachana.ai/api/v1/tts/inference', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-Key-ID': apiKey },
      body: JSON.stringify({
        text: text.trim(), voice: 'Priyasharm', model: 'timbre-v3.0', language: 'en-IN',
        audio_config: { sample_rate: 24_000, container: 'wav' },
      }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!upstream.ok) return sendJson(res, upstream.status >= 500 ? 502 : upstream.status, { error: `Gnani speech generation failed (${upstream.status}). Check the API key, access, and quota.` });
    res.statusCode = 200;
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'audio/wav');
    res.setHeader('Cache-Control', 'no-store');
    res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    if (!res.headersSent) sendJson(res, error.status || 502, { error: error.status ? error.message : 'Could not reach Gnani speech generation. Please try again.' });
  }
}
