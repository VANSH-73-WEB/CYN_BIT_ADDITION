# Cynbit Website Improvements: Career Assistant + Project Estimator

Two prototype features for cynbit.in, with a separate React client and Express server.

| Feature | Client route | Audience | Problem it solves |
|---|---|---|---|
| Career Assistant | `/careers` | Candidates | Roles must be read one by one to guess which fits. Visitors build a skills profile and get roles ranked with a transparent score and reasons. |
| Project Estimator | `/estimate` | Clients | A bare contact form loses visitors with no budget in mind. A live cost and time range plus a saved lead gives the team qualified enquiries. |

Leads are viewed at `/admin` (enter the admin key).

## Structure
```
client/   React + Vite + React Router     (client/.env)
server/   Node + Express + MongoDB        (server/.env)
```

## Run locally
```bash
# terminal 1: API
cd server
npm install
# edit server/.env  (MONGODB_URI and ADMIN_KEY for the estimator; Brevo optional)
npm run dev            # http://localhost:5000/api

# terminal 2: website
cd client
npm install
npm run dev            # http://localhost:5173
```
Tests: `cd server && npm test`. The Career Assistant needs no database or keys.

## Environment variables
**server/.env**: `PORT`, `CLIENT_ORIGIN` (frontend URL allowed by CORS), `MONGODB_URI`, `MONGODB_DB`, `ADMIN_KEY`, and optional `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `NOTIFY_EMAIL`.
**client/.env**: `VITE_API_URL` (server API base, e.g. `http://localhost:5000/api`).
`.env` files are gitignored; commit only the `.env.example` files.

## API (server)
- `GET /api/health`
- `GET /api/jobs` (filters `q`, `category`, `type`, `location`), `GET /api/jobs/:slug`
- `POST /api/match` with `{ skills, experience, interests, workPreference }`
- `POST /api/estimate`: validates, rate-limits per IP, checks a honeypot, recomputes the price server-side, saves the lead, emails the team via Brevo
- `GET /api/admin/leads` with header `x-admin-key`

## Matching logic
Score 0 to 100: 60% skill overlap, 25% experience fit, 10% interest fit, 5% work-preference fit. The UI shows matched skills and reasons. Scores are guidance, not hiring decisions.

## Deploy
- **Server** (Render/Railway): root `server`, build `npm install`, start `npm start`; set the server env vars with `CLIENT_ORIGIN` = the deployed client URL.
- **Client** (Vercel/Netlify): root `client`, build `npm run build`, output `dist`; set `VITE_API_URL` = `https://<your-server>/api`. `client/vercel.json` handles page refreshes on routes.
- In Atlas, allow the server's IP (or anywhere, for the demo).

## Notes and limitations
- `pricing.js` exists in both `client/src/lib` (live preview) and `server/src` (authoritative); keep them in sync. Prices are placeholders.
- Role data in `server/src/jobs.js` is a static catalogue; verify it against the live careers page. Nothing is submitted to Cynbit.
- Rate limiting is in-memory (per server process); the admin page uses a shared key. Use real auth in production.
- Free Render servers sleep when idle, so the first request after a pause can take about a minute.
- Independent prototype, not affiliated with Cynbit Technologies.
