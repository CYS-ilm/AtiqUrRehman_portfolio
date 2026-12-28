// Plain Node.js server (no framework): serves the built React site from
// dist/ and handles the contact form API. Use on Render, Railway, a VPS,
// or locally:  npm run build && npm start
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateContact, rateLimited, sendBrevoAlert, isAdmin } from './lib/contact.js';

const root = path.dirname(fileURLToPath(import.meta.url));

// Tiny .env loader for local runs (hosts inject real env vars themselves).
try {
  const envText = fs.readFileSync(path.join(root, '.env'), 'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch { /* no .env file — fine */ }

const PORT = Number(process.env.PORT || 3000);
const distDir = path.join(root, 'dist');
const dataFile = path.join(root, 'data', 'messages.json');

function readMessages() {
  try {
    const parsed = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMessage(record) {
  const messages = readMessages();
  messages.push(record);
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(messages, null, 2));
  return messages.length;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 64 * 1024) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  // ---- API: submit contact message ----
  if (url.pathname === '/api/contact' && req.method === 'POST') {
    let body;
    try {
      body = await readBody(req);
    } catch {
      return sendJson(res, 400, { ok: false, error: 'Invalid request body.' });
    }
    // Honeypot: real visitors never fill the hidden "company" field.
    if (body.company) return sendJson(res, 200, { ok: true, saved: false, alert: 'skipped_honeypot' });

    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    if (rateLimited(ip)) {
      return sendJson(res, 429, { ok: false, error: 'Too many messages from this connection. Please wait an hour and try again, or email directly.' });
    }

    const { errors, value } = validateContact(body);
    if (Object.keys(errors).length) return sendJson(res, 422, { ok: false, errors });

    const existing = readMessages();
    const record = {
      id: existing.length + 1,
      ...value,
      receivedAt: new Date().toISOString(),
      alert: 'pending',
    };
    // Save first — a message is never lost because email failed.
    let saved = true;
    try {
      saveMessage(record);
    } catch (err) {
      saved = false;
      console.error('Could not save message:', err.message);
    }
    const result = await sendBrevoAlert(record);
    record.alert = result.alert;
    record.alertDetail = result.detail;
    if (saved) {
      try {
        const all = readMessages();
        const idx = all.findIndex((m) => m.id === record.id);
        if (idx >= 0) {
          all[idx] = record;
          fs.writeFileSync(dataFile, JSON.stringify(all, null, 2));
        }
      } catch { /* status update is best-effort */ }
    }
    return sendJson(res, 200, { ok: true, saved, alert: result.alert, reference: record.id });
  }

  // ---- API: read saved messages (owner only) ----
  if (url.pathname === '/api/messages' && req.method === 'GET') {
    const auth = isAdmin(req);
    if (!auth.ok) return sendJson(res, auth.status, { ok: false, error: auth.error });
    const messages = readMessages().slice(-100).reverse();
    return sendJson(res, 200, { ok: true, count: messages.length, messages });
  }

  if (url.pathname.startsWith('/api/')) {
    return sendJson(res, 404, { ok: false, error: 'Not found.' });
  }

  // ---- Static files from dist/ with SPA fallback ----
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405);
    return res.end('Method not allowed');
  }
  const safePath = path.normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(distDir, safePath);
  if (!filePath.startsWith(distDir)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html'); // SPA fallback
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(503, { 'content-type': 'text/plain' });
    return res.end('Site not built yet. Run: npm run build');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'content-type': MIME[ext] || 'application/octet-stream',
    'cache-control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Atiq Ur Rehman portfolio running at http://localhost:${PORT}`);
  if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL) {
    console.log('Note: Brevo env vars not set — messages will save, email alerts will be "not_configured".');
  }
});
