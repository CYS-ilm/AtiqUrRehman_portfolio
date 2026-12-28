// Vercel serverless function: POST /api/contact
// Note: Vercel's filesystem is temporary, so the Brevo email alert is the
// primary record of each message here. We also try to save to /tmp so the
// response can report saved:true during the function's lifetime.
import fs from 'node:fs';
import { validateContact, rateLimited, sendBrevoAlert } from '../lib/contact.js';

const tmpFile = '/tmp/atiq-portfolio-messages.json';

function saveToTmp(record) {
  let messages = [];
  try {
    messages = JSON.parse(fs.readFileSync(tmpFile, 'utf8'));
    if (!Array.isArray(messages)) messages = [];
  } catch { /* first message */ }
  messages.push(record);
  fs.writeFileSync(tmpFile, JSON.stringify(messages));
  return true;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use POST.' });
  }
  const body = typeof req.body === 'string' ? safeParse(req.body) : (req.body || {});

  // Honeypot: real visitors never fill the hidden "company" field.
  if (body.company) return res.status(200).json({ ok: true, saved: false, alert: 'skipped_honeypot' });

  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) {
    return res.status(429).json({ ok: false, error: 'Too many messages from this connection. Please wait an hour and try again, or email directly.' });
  }

  const { errors, value } = validateContact(body);
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors });

  const record = {
    id: Date.now().toString(36).toUpperCase(),
    ...value,
    receivedAt: new Date().toISOString(),
    alert: 'pending',
  };

  let saved = false;
  try {
    saved = saveToTmp(record);
  } catch { /* email remains the primary record on Vercel */ }

  const result = await sendBrevoAlert(record);
  return res.status(200).json({ ok: true, saved, alert: result.alert, reference: record.id });
}

function safeParse(text) {
  try { return JSON.parse(text); } catch { return {}; }
}
