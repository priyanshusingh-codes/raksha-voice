const windows = new Map();

export function sendJson(res, status, value) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(value));
}

export async function readJson(req, maxBytes = 2_000_000) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString('utf8'));
  if (typeof req.body === 'string') return JSON.parse(req.body);
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > maxBytes) throw Object.assign(new Error('Request is too large.'), { status: 413 });
    parts.push(part);
  }
  return JSON.parse(Buffer.concat(parts).toString('utf8'));
}

export function authorizeSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  try {
    if (new URL(origin).host !== host) throw new Error('Cross-origin request.');
  } catch {
    throw Object.assign(new Error('Request origin is not allowed.'), { status: 403 });
  }
}

export function checkDemoRateLimit(req) {
  const now = Date.now();
  const forwarded = req.headers['x-forwarded-for'];
  const ip = String(forwarded || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  const current = windows.get(ip);
  if (!current || now - current.startedAt >= 60_000) {
    windows.set(ip, { startedAt: now, count: 1 });
  } else if (current.count >= 8) {
    throw Object.assign(new Error('Voice demo limit reached. Wait one minute and try again.'), { status: 429 });
  } else {
    current.count += 1;
  }
  if (windows.size > 2_000) {
    for (const [key, item] of windows) if (now - item.startedAt >= 60_000) windows.delete(key);
  }
}

export function getGnaniKey(req, service = '') {
  const specific = service ? `GNANI_${service.toUpperCase()}_API_KEY` : '';
  return (specific && (req.gnaniEnv?.[specific] || process.env[specific])) || req.gnaniEnv?.GNANI_API_KEY || process.env.GNANI_API_KEY || '';
}
