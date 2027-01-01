import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function cors(origin, env) {
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(x => x.trim());
  const ok = allowed.includes(origin) ? origin : allowed[0] || "*";
  return {
    "Access-Control-Allow-Origin": ok,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
export default {
 async fetch(request, env) {
  const origin=request.headers.get("Origin")||"";
  const headers=cors(origin,env);
  if(request.method==="OPTIONS")return new Response(null,{headers});
  const url=new URL(request.url);
  if(url.pathname!=="/upload-url"||request.method!=="POST")return new Response("Not found",{status:404,headers});
  try {
   const auth=request.headers.get("Authorization")||"";
   const token=auth.startsWith("Bearer ")?auth.slice(7):"";
   if(!token)return Response.json({error:"Brak tokenu logowania."},{status:401,headers});
   const verify=await fetch(`${env.SUPABASE_URL}/auth/v1/user`,{headers:{apikey:env.SUPABASE_ANON_KEY,Authorization:`Bearer ${token}`}});
   if(!verify.ok)return Response.json({error:"Sesja wygasła lub jest nieprawidłowa."},{status:401,headers});
   const user=await verify.json();
   if((user.email||"").toLowerCase()!==(env.ADMIN_EMAIL||"").toLowerCase())return Response.json({error:"Brak uprawnień administratora."},{status:403,headers});
   const body=await request.json();
   const type=body.contentType;
   if(!["video/mp4","video/webm"].includes(type))return Response.json({error:"Niedozwolony typ pliku."},{status:400,headers});
   const raw=String(body.filename||"video").replace(/[^a-zA-Z0-9._-]/g,"_").slice(-90);
   const key=`videos/${crypto.randomUUID()}-${raw}`;
   const s3=new S3Client({region:"auto",endpoint:`https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,credentials:{accessKeyId:env.R2_ACCESS_KEY_ID,secretAccessKey:env.R2_SECRET_ACCESS_KEY}});
   const command=new PutObjectCommand({Bucket:env.R2_BUCKET,Key:key,ContentType:type});
   const uploadUrl=await getSignedUrl(s3,command,{expiresIn:600});
   return Response.json({uploadUrl,key},{headers});
  } catch(e) { return Response.json({error:e.message||"Błąd serwera."},{status:500,headers}); }
 }
};
