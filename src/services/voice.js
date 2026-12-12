const RECORD_MS = 8_000;
const TARGET_RATE = 16_000;

function encodeWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeText = (offset, value) => [...value].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
  writeText(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); writeText(8, 'WAVE');
  writeText(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  writeText(36, 'data'); view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, value < 0 ? value * 0x8000 : value * 0x7fff, true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

async function recordWav() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    throw new Error('This browser cannot record audio. Try a current Chrome, Edge, or Safari browser, or type your question.');
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
  let recording;
  try {
    const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((type) => MediaRecorder.isTypeSupported(type));
    recording = await new Promise((resolve, reject) => {
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks = [];
      const timer = window.setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, RECORD_MS);
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => { window.clearTimeout(timer); reject(new Error('Microphone recording failed. Please try again.')); };
      recorder.onstop = () => { window.clearTimeout(timer); resolve(new Blob(chunks, { type: recorder.mimeType })); };
      recorder.start();
    });
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) throw new Error('Audio conversion is unavailable in this browser.');
  const context = new AudioContextClass();
  try {
    const decoded = await context.decodeAudioData(await recording.arrayBuffer());
    const source = decoded.getChannelData(0);
    const outputLength = Math.max(1, Math.round(source.length * TARGET_RATE / decoded.sampleRate));
    const mono = new Float32Array(outputLength);
    const scale = decoded.sampleRate / TARGET_RATE;
    for (let i = 0; i < outputLength; i++) {
      const at = i * scale;
      const left = Math.floor(at);
      const fraction = at - left;
      const right = Math.min(left + 1, source.length - 1);
      mono[i] = source[left] * (1 - fraction) + source[right] * fraction;
    }
    return encodeWav(mono, TARGET_RATE);
  } finally {
    await context.close();
  }
}

async function readResponse(response) {
  const value = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(value.error || `Gnani request failed (${response.status}).`);
  return value;
}

export const gnaniAdapter = {
  id: 'gnani',
  label: 'Gnani.ai speech services',
  canListen: true,
  canSpeak: true,
  async listen(onStatus = () => {}) {
    onStatus('Recording for up to 8 seconds…');
    const wav = await recordWav();
    onStatus('Sending the short recording to Gnani for transcription…');
    const bytes = new Uint8Array(await wav.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    const response = await fetch('/api/gnani/transcribe', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioBase64: btoa(binary) }),
    });
    const data = await readResponse(response);
    if (!data.transcript?.trim()) throw new Error('Gnani did not detect speech. Please try again or type your question.');
    return { text: data.transcript.trim(), detectedLanguage: data.detectedLanguage };
  },
  async answer(text) {
    const response = await fetch('/api/gnani/answer', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }),
    });
    return readResponse(response);
  },
  async speak(text) {
    const response = await fetch('/api/gnani/speak', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || `Gnani speech generation failed (${response.status}).`);
    }
    const url = URL.createObjectURL(await response.blob());
    const audio = new Audio(url);
    audio.addEventListener('ended', () => URL.revokeObjectURL(url), { once: true });
    audio.addEventListener('error', () => URL.revokeObjectURL(url), { once: true });
    await audio.play();
  },
};
