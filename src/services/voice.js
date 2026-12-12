// Voice adapter boundary. UI only depends on this shape:
//   { id, label, canListen, canSpeak, listen(): Promise<string>, speak(text): void }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// MOCK: pretends to hear a canned phrase. No audio, no network, no microphone.
export const mockAdapter = {
  id: 'mock', label: 'Mock voice (no real speech recognition)', canListen: true, canSpeak: false,
  async listen() { await wait(900); return 'Find the nearest cyclone shelter.'; },
  speak() {},
};

// TODO(Gnani, unverified access): implement gnaniAdapter with the same shape.
//   listen(): capture mic audio -> send to a VERIFIED Gnani ASR endpoint -> return transcript.
//   speak(text): request a VERIFIED Gnani TTS endpoint -> play audio.
// Call it from a backend proxy so credentials never ship in the client. Not implemented.

// Optional: browser speech APIs, only when supported. Works on some Chromium browsers.
export function createBrowserAdapter() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canSpeak = 'speechSynthesis' in window;
  if (!SR && !canSpeak) return null;
  return {
    id: 'browser', label: 'Browser speech (if permitted)', canListen: !!SR, canSpeak,
    listen: () => new Promise((resolve, reject) => {
      const r = new SR(); r.lang = 'en-IN';
      r.onresult = (e) => resolve(e.results[0][0].transcript);
      r.onerror = (e) => reject(new Error(e.error === 'not-allowed' ? 'Microphone permission was declined.' : `Speech error: ${e.error}`));
      r.onnomatch = () => reject(new Error('Could not understand. Try again or type.'));
      r.start();
    }),
    speak: (t) => window.speechSynthesis.speak(new SpeechSynthesisUtterance(t)),
  };
}
