# Atiq Ur Rehman — Portfolio Website

A portfolio website for **Atiq Ur Rehman** that adapts to both of his CVs:

- **Cyber Security view** — Red Team / VAPT first (red theme)
- **Network Operations view** — NOC / TAC first (teal theme)

Built with **React + Three.js** (interactive 3D network in the hero) and **Node.js**
(contact form + email alerts). Visitors use the contact form, and every message
is emailed to **atiqurrehmancs786@gmail.com**. Atiq can press **Reply** in his
inbox to answer the visitor directly.

Follow the steps below **in order**. You do not need to edit any code.

---

## Step 0 — What you need

1. A free **GitHub** account — https://github.com
2. A free **Brevo** account (sends the email alerts) — https://www.brevo.com
3. A free **Vercel** account (hosts the website) — https://vercel.com
   Sign up to Vercel with your GitHub account. It is the easiest way.

---

## Step 1 — Set up Brevo (email alerts)

Brevo is a free service that sends the "new message" emails for your website.
Your personal Gmail password is never used.

1. Go to https://www.brevo.com and create a free account.
2. Verify your email address from the confirmation email Brevo sends you.
3. In Brevo, open **Senders, Domains & Dedicated IPs → Senders**.
4. Click **Add a sender**. Use your name and an email you own
   (for example your Gmail). Brevo emails you a verification link — click it.
   This verified email is your `BREVO_SENDER_EMAIL`. Remember it exactly.
5. Open **SMTP & API → API Keys** (or **Settings → SMTP & API**).
6. Click **Generate a new API key**, name it `portfolio`, and copy the key.
   This is your `BREVO_API_KEY`. Keep it secret. Never share it, never put it
   in GitHub, never send it in chat.
7. If emails later fail with an "unrecognised IP" error: in Brevo open
   **Settings → Security → Authorized IPs** and **deactivate API-key IP
   blocking**. (Direct link: https://app.brevo.com/security/authorized-ips)

You now have two values ready:

| Name | Value |
| --- | --- |
| `BREVO_API_KEY` | the long key you copied in step 6 |
| `BREVO_SENDER_EMAIL` | the verified sender email from step 4 |

---

## Step 2 — Put the code on GitHub

1. Unzip `atiq-ur-rehman-portfolio.zip` on your computer.
2. On GitHub, click **New repository**. Name it `atiq-portfolio`.
   Keep it **Private** if you prefer. Do **not** tick "Add a README".
3. Upload the unzipped files:
   - Easiest: on the new repo page click **uploading an existing file** and
     drag in everything inside the unzipped folder (not the folder itself).
   - The repo's top level must contain `package.json`, `server.js`,
     `vercel.json`, `index.html`, and the `src`, `api`, `lib`, `public`
     folders.
4. Click **Commit changes**.

> ⚠️ Never upload a `.env` file with real keys. The included `.env.example`
> only has placeholder text and is safe.

---

## Step 3 — Deploy on Vercel (recommended)

1. Go to https://vercel.com and log in with GitHub.
2. Click **Add New → Project**.
3. Find `atiq-portfolio` in the list and click **Import**.
4. Vercel detects Vite automatically. Do not change the build settings
   (`npm run build`, output `dist` — already set in `vercel.json`).
5. Before clicking Deploy, open **Environment Variables** and add these
   one by one (Name on the left, Value on the right):

   | Name | Value |
   | --- | --- |
   | `BREVO_API_KEY` | your Brevo API key from Step 1 |
   | `BREVO_SENDER_EMAIL` | your verified Brevo sender email |
   | `BREVO_SENDER_NAME` | `Atiq Ur Rehman Portfolio` |
   | `CONTACT_TO_EMAIL` | `atiqurrehmancs786@gmail.com` |
   | `ADMIN_TOKEN` | invent a long random password, e.g. 30+ characters |

6. Click **Deploy** and wait for "Congratulations".
7. Click the preview image / **Visit** to open your live website.
   Your link looks like `https://atiq-portfolio.vercel.app`.

### Test it

1. Open the website, scroll to **Contact**, send yourself a test message.
2. You should see "Message sent ✓ Reference #…".
3. Within a minute, an email arrives at **atiqurrehmancs786@gmail.com**
   with subject `New portfolio message: …`.
4. Press **Reply** on that email — it goes to the visitor's address.

If the email does not arrive: check spam, then re-check the two Brevo values
in Vercel (**Project → Settings → Environment Variables**), fix them, then
**Deployments → ⋯ → Redeploy**. Also do the IP-blocking step (Step 1.7).

### Sharing the two versions

- Cyber Security employers: share `https://your-site.vercel.app/#cyber-security`
- Network Operations employers: share `https://your-site.vercel.app/#network-operations`

The page opens in that view automatically.

> Note: on Vercel, saved messages live only temporarily on the server, so the
> **email alert is your permanent record** of each message. That is normal.

---

## Alternative — Deploy on Render or Railway (Node server)

Use this if you prefer a real Node server that also **stores messages in a
file** (`data/messages.json`) you can read through the API.

### Render

1. https://render.com → sign up with GitHub.
2. **New → Web Service** → connect the `atiq-portfolio` repo.
3. Settings:
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
4. Under **Environment**, add the same five variables from Step 3.5.
5. Click **Create Web Service**. Your link looks like
   `https://atiq-portfolio.onrender.com`.
   (Free services sleep when idle, so the first visit may take ~1 minute.)

### Railway

1. https://railway.app → sign up with GitHub.
2. **New Project → Deploy from GitHub repo** → pick `atiq-portfolio`.
3. Railway runs `npm start` automatically. In **Variables**, add the same
   five variables from Step 3.5.
4. In **Settings → Networking**, click **Generate Domain** for your link.

### Reading saved messages (Render/Railway/local)

Messages are stored in `data/messages.json` and can be read with your
`ADMIN_TOKEN`:

```bash
curl -H "x-admin-token: YOUR_ADMIN_TOKEN" https://your-site.example/api/messages
```

Keep the token secret — anyone with it can read your messages.

---

## Run it on your own computer (local)

You need Node.js 18 or newer: https://nodejs.org

```bash
cd atiq-portfolio          # the unzipped folder
npm install                # download dependencies (first time only)
npm run build              # build the website into dist/
npm start                  # start the Node server
```

Open http://localhost:3000

For email alerts locally: copy `.env.example` to a new file named `.env`,
paste your real Brevo values into it, and restart `npm start`.
Without Brevo values the site still works — messages save to
`data/messages.json` and the form reports `alert: "not_configured"`.

For frontend development with hot reload:

```bash
npm start        # terminal 1: API server on port 3000
npm run dev      # terminal 2: Vite dev server, open the printed link
```

---

## Environment variables (complete list)

| Name | Required | What it is |
| --- | --- | --- |
| `BREVO_API_KEY` | For email alerts | Secret API key from Brevo (Step 1.6) |
| `BREVO_SENDER_EMAIL` | For email alerts | Sender email verified in Brevo (Step 1.4) |
| `BREVO_SENDER_NAME` | Optional | Display name on alert emails |
| `CONTACT_TO_EMAIL` | Optional | Where alerts go. Default `atiqurrehmancs786@gmail.com` |
| `ADMIN_TOKEN` | For reading messages | Long random password you invent |
| `PORT` | Local only | Hosts set this automatically |

Secrets live **only** in your host dashboard (or your local `.env`).
They are never in the frontend code and never visible to visitors.

---

## What's inside

```
index.html          page shell
src/                React app (App.jsx, ThreeHero.jsx 3D scene, data.js content)
public/cv/          both CV PDFs (download buttons)
api/contact.js      Vercel serverless contact endpoint
api/messages.js     Vercel serverless messages endpoint (owner only)
lib/contact.js      shared validation + Brevo email logic
server.js           plain Node server (Render / Railway / local)
vercel.json         Vercel build + routing config
.env.example        placeholder env vars (safe to share)
```

Contact-form protection: input validation, hidden honeypot field for bots,
rate limiting (5 messages/hour per connection), and email header-injection
escaping. A message is saved **before** the email is attempted, so an email
failure never loses a message where storage is available.

## Updating the site later

Edit files (for example `src/data.js` for content), commit to GitHub, and
Vercel/Render/Railway redeploys automatically.
