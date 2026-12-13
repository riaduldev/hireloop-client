# HireLoop Client

Next.js 16 (App Router) front end for HireLoop: job board, seeker/recruiter
dashboards, admin console, and better-auth (email + password and Google
OAuth). Data is stored in MongoDB and served by the HireLoop API.

## Local development

```bash
cp .env.example .env   # fill in the values
npm install
npm run dev
```

The app runs on <http://localhost:3000>. The API defaults to
<http://localhost:5000>; point `NEXT_PUBLIC_API_BASE_URL` (or the optional
server-only `API_BASE_URL`) at the deployed API to use remote data.

### Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run format` | Prettier |

## Environment variables

See `.env.example` for the full list. The important ones:

| Variable | Notes |
| --- | --- |
| `BETTER_AUTH_URL` | Public app URL, no trailing slash. Must match `NEXT_PUBLIC_BETTER_AUTH_URL`. |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Same value as `BETTER_AUTH_URL`. Inlined at build time. |
| `BETTER_AUTH_SECRET` | 32+ random characters. Keep it stable across deploys. |
| `MONGO_DB_URI` | Atlas URI for the `hireloopdb` database. Percent-encode special characters in the password. Must be the same database the API uses. |
| `NEXT_PUBLIC_API_BASE_URL` | API origin **with protocol**, e.g. `https://hireloop-sarver-six.vercel.app`. |
| `API_BASE_URL` | Optional server-only override, read at runtime. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials. |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Used by the sign-up avatar upload. |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Premium checkout. |

## Deployment checklist (Vercel)

1. Set every variable for the **Production** environment. `NEXT_PUBLIC_*`
   values are baked into the build, so **redeploy after changing any env var**.
2. `NEXT_PUBLIC_API_BASE_URL` and `API_BASE_URL` must include `https://`.
   A protocol-less value makes `fetch` throw `Failed to parse URL`.
3. `MONGO_DB_URI` must be the Atlas URI (not a local one) and must match the
   database used by the API server. A bad password closes the MongoDB topology
   and every auth request fails with `MongoTopologyClosedError`.
4. In Google Cloud Console, add
   `{BETTER_AUTH_URL}/api/auth/callback/google` as an authorized redirect URI
   (and the matching JavaScript origin).
5. Set the Stripe webhook/checkout keys used by the payment flow.
6. After deploying, check `/api/health`. It must return
   `{"status":"ok","checks":{"mongodb":"ok",...}}`.
