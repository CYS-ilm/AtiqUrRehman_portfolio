// Vercel serverless function: GET /api/messages (owner only)
// On Vercel the filesystem is temporary, so this only returns messages
// saved to /tmp by warm function instances. The Brevo email alert in
// Atiq's inbox is the reliable record. On Render/Railway/local, server.js
// serves this same route from data/messages.json instead.
import fs from 'node:fs';
import { isAdmin } from '../lib/contact.js';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use GET.' });
  }
  const auth = isAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

  let messages = [];
  try {
    messages = JSON.parse(fs.readFileSync('/tmp/atiq-portfolio-messages.json', 'utf8'));
    if (!Array.isArray(messages)) messages = [];
  } catch { /* nothing saved in this instance yet */ }

  return res.status(200).json({
    ok: true,
    count: messages.length,
    note: 'Vercel storage is temporary — check the email alerts in your inbox for the full record.',
    messages: messages.slice(-100).reverse(),
  });
}
