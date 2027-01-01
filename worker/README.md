# VIDORA upload Worker

## Install and deploy
1. Install Node.js LTS.
2. In this folder run `npm install`.
3. Run `npx wrangler login`.
4. Set the secrets (never commit these values):
   - `npx wrangler secret put SUPABASE_ANON_KEY`
   - `npx wrangler secret put R2_ACCOUNT_ID`
   - `npx wrangler secret put R2_ACCESS_KEY_ID`
   - `npx wrangler secret put R2_SECRET_ACCESS_KEY`
5. Check `wrangler.toml`: `SUPABASE_URL`, `ADMIN_EMAIL`, `R2_BUCKET`, `ALLOWED_ORIGIN`.
6. Run `npm run deploy` and copy the Worker URL into `app.js`.

The R2 token should have Object Read & Write permissions limited to the `migo-cinem` bucket.
