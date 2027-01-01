# VIDORA upload worker

Deploy this Worker with Wrangler. Set the following variables/secrets:
- `SUPABASE_URL` — Supabase project URL (variable)
- `SUPABASE_ANON_KEY` — Supabase anon/publishable key (variable)
- `ADMIN_EMAIL` — exact single administrator email (variable)
- `ALLOWED_ORIGIN` — exact GitHub Pages origin, e.g. `https://YOURNAME.github.io` (variable; no path)
- `R2_ACCOUNT_ID` — Cloudflare account ID (variable)
- `R2_BUCKET` — R2 bucket name (variable)
- `R2_ACCESS_KEY_ID` — R2 S3 access key (secret)
- `R2_SECRET_ACCESS_KEY` — R2 S3 secret (secret)

Use a public custom domain for the R2 bucket and put that URL in `VIDEO_PUBLIC_BASE_URL` in the website config. Do not expose R2 credentials in website files.
