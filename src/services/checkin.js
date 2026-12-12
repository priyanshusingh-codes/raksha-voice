// Family check-in. Nothing is transmitted: there is no messaging backend.
// States: sending -> recorded_local (online) | queued_offline (offline). Neither means delivered.
// TODO: real delivery (SMS/push/WhatsApp) needs a backend, consent records and rate limits.
export async function sendCheckIn({ contacts, message, online }) {
  await new Promise((r) => setTimeout(r, 600));
  return {
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    to: contacts.map((c) => c.name),
    message,
    state: online ? 'recorded_local' : 'queued_offline',
  };
}
export const CHECKIN_STATE_TEXT = {
  sending: 'Sending…',
  recorded_local: 'Saved on this device only. No message was sent (demo has no messaging service).',
  queued_offline: 'Offline: saved on this device, not sent. Nothing will be sent automatically in this demo.',
};
