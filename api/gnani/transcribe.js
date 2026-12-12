import { authorizeSameOrigin, checkDemoRateLimit, getGnaniKey, readJson, sendJson } from '../../server/gnaniShared.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Use POST.' });
  try {
    authorizeSameOrigin(req);
    checkDemoRateLimit(req);
    const apiKey = getGnaniKey(req, 'stt');
    if (!apiKey) return sendJson(res, 503, { error: 'Gnani is not configured on the server yet. Add a Gnani API key in Vercel project settings.' });

    const body = await readJson(req);
    if (typeof body.audioBase64 !== 'string' || body.audioBase64.length > 1_800_000) {
      return sendJson(res, 400, { error: 'A short WAV recording is required (maximum 30 seconds).' });
    }
    const audio = Buffer.from(body.audioBase64, 'base64');
    if (audio.length < 44 || audio.length > 1_300_000 || audio.toString('ascii', 0, 4) !== 'RIFF' || audio.toString('ascii', 8, 12) !== 'WAVE') {
      return sendJson(res, 400, { error: 'The recording was not a valid WAV file or was too large.' });
    }
    const byteRate = audio.readUInt32LE(28);
    const durationSeconds = byteRate ? audio.readUInt32LE(40) / byteRate : 0;
    if (durationSeconds <= 0 || durationSeconds > 10) return sendJson(res, 400, { error: 'Please send a recording of 10 seconds or less.' });

    const form = new FormData();
    form.append('audio_file', new Blob([audio], { type: 'audio/wav' }), 'raksha-voice.wav');
    form.append('model', 'prisma-v3.0');
    form.append('language_code', 'indic-auto');
    const upstream = await fetch('https://api.vachana.ai/stt/v3', {
      method: 'POST', headers: { 'X-API-Key-ID': apiKey }, body: form, signal: AbortSignal.timeout(60_000),
    });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return sendJson(res, upstream.status >= 500 ? 502 : upstream.status, { error: `Gnani transcription failed (${upstream.status}). Check the API key, access, and quota.` });
    return sendJson(res, 200, { transcript: result.transcript || '', detectedLanguage: result.detected_language_code || '' });
  } catch (error) {
    return sendJson(res, error.status || 502, { error: error.status ? error.message : 'Could not reach Gnani speech recognition. Please try again or type your question.' });
  }
}
