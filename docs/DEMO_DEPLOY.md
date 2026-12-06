# Public demo on Render (free tier)

A shareable demo of the website with sample listings. It is **not** a production launch: no real users, no real money, no real SMS. Production steps are in `DEPLOYMENT.md`.

## What the demo is

| Setting | Value | Effect |
|---|---|---|
| `APP_ENV` | `staging` | Demo seed allowed; `robots.txt` blocks search engines |
| OTP | `dev` | Login codes are not sent by SMS; they appear in the API service log on Render |
| Payments | `sandbox` | Checkout is simulated; no money moves |
| Storage | `local` (no disk) | Uploaded photos disappear when the service restarts; demo photos are recreated automatically on start |
| Staff two-step verification | required | Admin/moderator logins need an authenticator app |
| Region | Singapore | Render has no India region; fine for a demo with sample data only |

Free-tier limits: each service sleeps after about 15 minutes without visits, so the first page after a pause takes 30–60 seconds. Render's free PostgreSQL expires after a limited period (Render shows the date on the database page); you can upgrade it or recreate it from the Blueprint, and the demo data will be seeded again.

## Steps (about 15 minutes, no card needed for the free plan at time of writing)

1. Sign up at https://render.com with the GitHub account that owns `drsaravanamd0330-lang/properbysel`, and allow Render to read that repository.
2. In Render: **New → Blueprint**, pick the `properbysel` repository and the `main` branch. Render reads `render.yaml` and shows one database and two web services.
3. Click **Apply**. The first build takes 5–10 minutes per service.
4. Open the web service. Its URL should be `https://properbysel-demo-web.onrender.com`. If Render added a suffix to either URL (because the name was taken):
   - On **properbysel-demo-api** → Environment: set `WEB_ORIGIN` to the real web URL and `PUBLIC_API_URL` to the real API URL.
   - On **properbysel-demo-web** → Environment: set `API_INTERNAL_URL` and `PUBLIC_API_URL` to the real API URL, and `SITE_URL` to the real web URL.
   - Redeploy both (web needs a rebuild because the API URL is baked into the build).
5. Check: `https://<api-url>/health` shows `"env":"staging"`; the home page and search show demo listings with photos.

## Logging in on the demo

Demo accounts are `+91 90000 00001` to `+91 90000 00006` (see `apps/api/prisma/seed.ts`). After requesting a code, open **properbysel-demo-api → Logs** on Render and look for the OTP line. Staff accounts will ask you to set up an authenticator app on first login.

## Turning it off

Suspend or delete the three resources in Render. Nothing else depends on them.
