# VIDORA 2.0 — members-only video library

## What this starter implements
- Email/password registration and login with Supabase Auth.
- Only authenticated users can read the published video catalog.
- One administrator (email allowlist) can publish YouTube links or upload MP4/WebM files.
- Video binaries are uploaded directly from the browser to Cloudflare R2 using short-lived presigned URLs issued by a Cloudflare Worker.
- Playback uses HTML5 video for R2 files and YouTube's official embed player for YouTube sources.
- Blue visual identity `#2563EB`.

## Important limitations / launch checklist
1. The files are a configurable starter, not a live connected service. You must create Supabase and Cloudflare projects and fill in the configuration.
2. Supabase Free Storage is not used for video binaries. R2 is used because longer videos can exceed Supabase's 50 MB per-file Free limit.
3. R2 is object storage, not a video transcoding service. Upload 720p MP4 files encoded with H.264 video + AAC audio for broad browser compatibility. There is no adaptive bitrate/HLS in this first implementation.
4. Configure an R2 public custom domain (or a suitable public delivery domain) for playback. The sample app assumes `VIDEO_PUBLIC_BASE_URL` points to it.
5. The R2 upload Worker checks the Supabase session and the administrator email. The database RLS policies separately restrict inserts/deletes to that same email.
6. Before going public, set Supabase Auth → URL Configuration → Site URL and allowed redirect URLs to the actual GitHub Pages URL.
7. For public registration, enable email confirmations in Supabase if desired. Set up SMTP for reliable confirmation emails.
8. Add rate limiting / abuse controls and a privacy policy before inviting users. Registration means users need accounts; no anonymous viewing is allowed.
9. Only publish videos you own or have permission to distribute. A YouTube embed does not grant permission to download or rehost the video.

## Setup
### A. Supabase
1. Create a Supabase project.
2. In Project Settings → API, copy Project URL and anon/publishable key.
3. Open SQL Editor and run `supabase-schema.sql`. Replace `admin@example.com` with the exact admin email before running.
4. In Authentication → URL Configuration, set the Site URL to your GitHub Pages URL.
5. Create the first admin user by registering with the same email configured above. Confirm the email if confirmation is enabled.

### B. Cloudflare R2
1. Create an R2 bucket.
2. Configure a public custom domain for the bucket (for example `media.yourdomain.example`). Use your actual domain.
3. Create an R2 S3 API token with object write permission limited to this bucket.
4. Note account ID, bucket name, access key ID and secret access key.

### C. Cloudflare Worker
1. Open `worker/` in a terminal.
2. Run `npm install`.
3. Run `npx wrangler login`.
4. Add variables with `npx wrangler secret put` for secret values and configure plain variables in Worker settings. Required names are listed in `worker/README.md`.
5. Deploy with `npm run deploy`.
6. Copy the Worker URL.

### D. Website config
Edit `app.js`:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `UPLOAD_WORKER_URL`
- `VIDEO_PUBLIC_BASE_URL`
Also set `ADMIN_EMAIL` to your exact admin email.

Upload `index.html`, `style.css`, and `app.js` to the root of your GitHub Pages repository. Keep `supabase-schema.sql` for setup reference.

## Usage
- Visitors register/login before the library loads.
- The admin signs in with the configured email and sees the Panel button.
- Upload file or choose YouTube tab.
- Fill in title/category and publish.
- Logged-in members can play published materials.

## Security notes
- Never put a Supabase service-role key or R2 secret in frontend JavaScript.
- The Supabase anon key is designed to be public; RLS is the security boundary.
- The Worker checks admin identity server-side before issuing upload URLs.
- This is a practical starter. For a production launch, review security rules, CORS origin, storage delivery access, quotas and legal rights to every video.
