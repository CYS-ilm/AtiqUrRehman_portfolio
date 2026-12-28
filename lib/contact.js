// Shared contact-form logic used by server.js (Render/Railway/local)
// and api/contact.js (Vercel serverless). No secrets ever reach the frontend:
// BREVO_API_KEY is read only here, on the server.

export const TOPICS = ['Job opportunity', 'Internship', 'Collaboration', 'Other'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Strip CR/LF so visitor input can never inject extra email headers.
export function singleLine(value, max = 120) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function validateContact(body) {
  const errors = {};
  const name = singleLine(body?.name, 80);
  const email = singleLine(body?.email, 160).toLowerCase();
  const topic = singleLine(body?.topic, 40);
  const message = String(body?.message ?? '').trim().slice(0, 2000);

  if (name.length < 2) errors.name = 'Please enter your name (at least 2 characters).';
  if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address, like name@example.com.';
  if (!TOPICS.includes(topic)) errors.topic = 'Please choose a topic.';
  if (message.length < 10) errors.message = 'Please write a little more (at least 10 characters).';

  return { errors, value: { name, email, topic, message } };
}

// Simple in-memory rate limit: max 5 submissions per IP per hour.
// (Per server instance; good enough to stop casual flooding.)
const hits = new Map();
export function rateLimited(ip) {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < hour);
  if (list.length >= 5) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  return false;
}

export async function sendBrevoAlert(record) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = singleLine(process.env.BREVO_SENDER_NAME || 'Atiq Ur Rehman Portfolio', 80);
  const toEmail = singleLine(process.env.CONTACT_TO_EMAIL || 'atiqurrehmancs786@gmail.com', 160);

  if (!apiKey || !senderEmail) {
    return { alert: 'not_configured', detail: 'BREVO_API_KEY / BREVO_SENDER_EMAIL not set' };
  }

  const subject = singleLine(`New portfolio message: ${record.topic} from ${record.name}`, 160);
  const text = [
    'New message from your portfolio contact form',
    '',
    `Name:      ${record.name}`,
    `Email:     ${record.email}`,
    `Topic:     ${record.topic}`,
    `Reference: #${record.id}`,
    `Received:  ${record.receivedAt}`,
    '',
    'Message:',
    record.message,
    '',
    'Tip: press Reply in your inbox to answer the visitor directly.',
  ].join('\n');

  const html = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#111">
    <h2 style="margin:0 0 12px">New message from your portfolio</h2>
    <p><strong>Name:</strong> ${escapeHtml(record.name)}<br>
    <strong>Email:</strong> ${escapeHtml(record.email)}<br>
    <strong>Topic:</strong> ${escapeHtml(record.topic)}<br>
    <strong>Reference:</strong> #${escapeHtml(record.id)}<br>
    <strong>Received:</strong> ${escapeHtml(record.receivedAt)}</p>
    <p style="white-space:pre-wrap;border-left:3px solid #888;padding-left:12px">${escapeHtml(record.message)}</p>
    <p>Tip: press <strong>Reply</strong> in your inbox to answer the visitor directly.</p>
  </div>`;

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: toEmail, name: 'Atiq Ur Rehman' }],
        replyTo: { email: record.email, name: record.name },
        subject,
        textContent: text,
        htmlContent: html,
      }),
    });
    if (!res.ok) {
      const detail = (await res.text()).slice(0, 300);
      return { alert: 'failed', detail: `Brevo HTTP ${res.status}: ${detail}` };
    }
    const data = await res.json().catch(() => ({}));
    return { alert: 'sent', detail: data.messageId || 'accepted by Brevo' };
  } catch (err) {
    return { alert: 'failed', detail: String(err?.message || err).slice(0, 300) };
  }
}

export function isAdmin(req) {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) return { ok: false, status: 503, error: 'ADMIN_TOKEN is not set on the server.' };
  const given =
    req.headers?.['x-admin-token'] ||
    (typeof req.headers?.get === 'function' ? req.headers.get('x-admin-token') : '');
  if (!given || given.length !== expected.length) {
    return { ok: false, status: 401, error: 'Missing or wrong x-admin-token header.' };
  }
  // Constant-time-ish comparison.
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  if (diff !== 0) return { ok: false, status: 401, error: 'Missing or wrong x-admin-token header.' };
  return { ok: true };
}
