import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const allowedTypes = new Set(["video/mp4", "video/webm"]);
const corsHeaders = (origin, env) => ({
  "Access-Control-Allow-Origin": origin === env.ALLOWED_ORIGIN ? origin : env.ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const json = (body, status=200) => new Response(JSON.stringify(body), {
      status, headers: { ...headers, "Content-Type": "application/json" }
    });
    if (origin !== env.ALLOWED_ORIGIN) return json({error:"Origin not allowed"},403);
    const url = new URL(request.url);
    if (url.pathname !== "/upload-url" || request.method !== "POST")
      return json({error:"Not found"},404);

    const auth = request.headers.get("Authorization") || "";
    if (!auth.startsWith("Bearer ")) return json({error:"Missing session"},401);
    const token = auth.slice(7);
    const userResponse = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: { "Authorization": `Bearer ${token}`, "apikey": env.SUPABASE_ANON_KEY }
    });
    if (!userResponse.ok) return json({error:"Invalid session"},401);
    const user = await userResponse.json();
    if ((user.email || "").toLowerCase() !== (env.ADMIN_EMAIL || "").toLowerCase())
      return json({error:"Administrator only"},403);

    let body;
    try { body = await request.json(); } catch { return json({error:"Invalid JSON"},400); }
    if (!body.filename || !allowedTypes.has(body.contentType))
      return json({error:"Only MP4 and WebM files are allowed"},400);

    const safeName = String(body.filename).replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120);
    const key = `videos/${crypto.randomUUID()}-${safeName}`;
    const s3 = new S3Client({
      region: "auto",
      endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: env.R2_ACCESS_KEY_ID, secretAccessKey: env.R2_SECRET_ACCESS_KEY }
    });
    const command = new PutObjectCommand({
      Bucket: env.R2_BUCKET,
      Key: key,
      ContentType: body.contentType
    });
    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
    return json({ uploadUrl, key, expiresIn: 300 });
  }
};
