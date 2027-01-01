/* VIDORA: public catalog + Supabase Auth + Cloudflare R2 upload worker.
   Fill CONFIG below before deployment. Never put service-role or R2 secret keys in this file. */
const CONFIG = {
  // Wklej Project URL z Supabase (np. https://xxxxx.supabase.co)
  SUPABASE_URL: "sb_publishable_XNk4o1VDYX2gqGSXhQUDGQ_kge58qoO",
  // Publiczny anon/publishable key z Supabase. Nigdy nie wklejaj service_role/secret key.
  SUPABASE_ANON_KEY: "sb_publishable_XNk4o1VDYX2gqGSXhQUDGQ_kge58qoO",
  UPLOAD_WORKER_URL: "https://YOUR-WORKER.workers.dev",
  VIDEO_PUBLIC_BASE_URL: "https://YOUR-R2-CUSTOM-DOMAIN"
};
const ADMIN_EMAIL = "YOUR_ADMIN_EMAIL@example.com"; // ustaw ten sam adres co w SQL i Workerze
const sb = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
let session = null, isAdmin = false, items = [], category = "Wszystkie", source = "file", authMode = "login";
const $ = id => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

function msg(id,text){$(id).textContent=text||""}
function show(id){$(id).hidden=false;document.body.style.overflow="hidden"}
function hide(id){$(id).hidden=true;document.body.style.overflow=""}
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>hide(b.dataset.close));
document.querySelectorAll(".overlay").forEach(o=>o.addEventListener("click",e=>{if(e.target===o)hide(o.id)}));
function ytId(url){try{let u=new URL(url);if(u.hostname.includes("youtu.be"))return u.pathname.slice(1);return u.searchParams.get("v")||u.pathname.split("/").pop()}catch{return null}}
function posterUrl(v){return v.poster_url||(v.source_type==="youtube"&&v.youtube_id?`https://img.youtube.com/vi/${v.youtube_id}/hqdefault.jpg`:"")}
function render(){
  const cats=["Wszystkie",...new Set(items.map(v=>v.category).filter(Boolean))];
  $("categories").innerHTML=cats.map(c=>`<button class="chip ${c===category?"selected":""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  const q=$("search").value.toLowerCase();
  const shown=items.filter(v=>(category==="Wszystkie"||v.category===category)&&`${v.title} ${v.description||""} ${v.category}`.toLowerCase().includes(q));
  $("count").textContent=`${items.length} materiałów`;
  $("grid").innerHTML=shown.map(v=>{const p=posterUrl(v);return `<article class="card" data-play="${esc(v.id)}"><div class="poster">${p?`<img loading="lazy" src="${esc(p)}" alt="">`:`<div class="poster-fallback">VIDORA</div>`}<span class="poster-play">▶</span></div><div class="card-copy"><div class="meta"><span class="tag">${esc(v.category)}</span><span>${v.year||""}</span></div><h3>${esc(v.title)}</h3><p>${esc(v.description||"")}</p></div></article>`}).join("");
  $("notice").hidden=!!session;
  $("grid").hidden=!session||shown.length===0;
  if(session&&shown.length===0){$("notice").hidden=false;$("notice").textContent="Nie znaleziono materiałów. Spróbuj zmienić wyszukiwanie."}
  renderAdmin();
}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function loadItems(){
  if(!session){items=[];render();return}
  const {data,error}=await sb.from("videos").select("*").eq("published",true).order("created_at",{ascending:false});
  if(error){$("notice").textContent="Nie udało się pobrać biblioteki: "+error.message;$("notice").hidden=false;return}
  items=data||[];render();
}
async function updateSession(){
  const {data}=await sb.auth.getSession();session=data.session;
  isAdmin=!!session&&session.user.email?.toLowerCase()===ADMIN_EMAIL.toLowerCase();
  $("userLabel").textContent=session?session.user.email:"";
  $("authButton").textContent=session?"Wyloguj":"Zaloguj się";
  document.getElementById("adminOpen")?.remove();
  if(session&&isAdmin){
    const b=document.createElement("button");b.className="button";b.id="adminOpen";b.textContent="Panel";
    $("authButton").before(b);b.onclick=()=>show("adminModal");
  }
  await loadItems();
}
function setAuthMode(mode){authMode=mode;$("authTitle").textContent=mode==="login"?"Zaloguj się":"Utwórz konto";$("authSubmit").textContent=mode==="login"?"Zaloguj się":"Zarejestruj się";$("toggleAuth").textContent=mode==="login"?"Nie masz konta? Zarejestruj się":"Masz już konto? Zaloguj się";$("authDescription").textContent=mode==="login"?"Zaloguj się, aby oglądać materiały.":"Załóż konto, aby uzyskać dostęp do biblioteki.";msg("authMessage","")}
$("authButton").onclick=async()=>{if(session){await sb.auth.signOut();await updateSession()}else{setAuthMode("login");show("authModal")}};
$("toggleAuth").onclick=()=>setAuthMode(authMode==="login"?"signup":"login");
$("authForm").onsubmit=async e=>{e.preventDefault();msg("authMessage","Przetwarzanie…");const email=$("email").value.trim(),password=$("password").value;let r=authMode==="login"?await sb.auth.signInWithPassword({email,password}):await sb.auth.signUp({email,password});if(r.error){msg("authMessage",r.error.message);return}if(authMode==="signup"&&!r.data.session){msg("authMessage","Sprawdź skrzynkę e-mail i potwierdź konto.");return}hide("authModal");await updateSession()};
$("search").oninput=render;
$("categories").onclick=e=>{const b=e.target.closest("[data-cat]");if(b){category=b.dataset.cat;render()}};
$("grid").onclick=e=>{const c=e.target.closest("[data-play]");if(c){const v=items.find(x=>x.id===c.dataset.play);if(v)play(v)}};
function play(v){$("player").innerHTML=v.source_type==="youtube"?`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube_id)}?autoplay=1" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`:`<video controls autoplay playsinline preload="metadata" src="${esc(v.video_url)}"></video>`;$("playerCategory").textContent=v.category;$("playerTitle").textContent=v.title;$("playerDescription").textContent=v.description||"";show("playerModal")}
$("playerModal").addEventListener("click",e=>{if(e.target===$("playerModal")){$("player").innerHTML="";hide("playerModal")}});
document.querySelector('#playerModal .x').onclick=()=>{$("player").innerHTML="";hide("playerModal")};
document.querySelectorAll("[data-source]").forEach(b=>b.onclick=()=>{source=b.dataset.source;document.querySelectorAll("[data-source]").forEach(x=>x.classList.toggle("selected",x===b));$("fileFields").hidden=source!=="file";$("youtubeFields").hidden=source!=="youtube"});
$("publishForm").onsubmit=async e=>{
 e.preventDefault();if(!isAdmin){msg("publishMessage","Brak uprawnień administratora.");return}
 const btn=$("publishButton");btn.disabled=true;btn.textContent="Publikowanie…";msg("publishMessage","");
 try{
  const title=$("title").value.trim(),cat=$("category").value.trim(),year=Number($("year").value)||null,description=$("description").value.trim(),poster=$("poster").value.trim()||null;
  let payload={title,category:cat,year,description,poster_url:poster,published:true,source_type:source,video_url:null,youtube_id:null};
  if(source==="youtube"){const id=ytId($("youtubeUrl").value.trim());if(!id)throw Error("Podaj prawidłowy link YouTube.");payload.youtube_id=id}
  else{
   const file=$("videoFile").files[0];if(!file)throw Error("Wybierz plik wideo.");
   if(!["video/mp4","video/webm"].includes(file.type))throw Error("Dozwolone są pliki MP4 i WebM.");
   const token=session.access_token;
   const signed=await fetch(CONFIG.UPLOAD_WORKER_URL+"/upload-url",{method:"POST",headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({filename:file.name,contentType:file.type})});
   const signedData=await signed.json();if(!signed.ok)throw Error(signedData.error||"Nie udało się przygotować przesyłania.");
   const upload=await fetch(signedData.uploadUrl,{method:"PUT",headers:{"Content-Type":file.type},body:file});if(!upload.ok)throw Error("Przesyłanie do magazynu nie powiodło się.");
   payload.video_url=CONFIG.VIDEO_PUBLIC_BASE_URL+"/"+signedData.key;
  }
  const {error}=await sb.from("videos").insert(payload);if(error)throw error;
  $("publishForm").reset();msg("publishMessage","Materiał opublikowany.");await loadItems();
 }catch(err){msg("publishMessage",err.message||"Wystąpił błąd.")}
 finally{btn.disabled=false;btn.textContent="Opublikuj materiał"}
};
function renderAdmin(){
 if(!isAdmin)return;
 $("adminCount").textContent=items.length+" widocznych";
 $("adminList").innerHTML=items.map(v=>`<div class="admin-row"><div><b>${esc(v.title)}</b><small>${esc(v.category)} · ${v.source_type==="youtube"?"YouTube":"Plik wideo"}</small></div><button class="del" data-remove="${esc(v.id)}">Usuń</button></div>`).join("")||'<p class="tip">Brak opublikowanych materiałów.</p>';
}
$("adminList").onclick=async e=>{const b=e.target.closest("[data-remove]");if(!b||!confirm("Usunąć publikację z biblioteki?"))return;const {error}=await sb.from("videos").delete().eq("id",b.dataset.remove);if(error)alert(error.message);else await loadItems()};
sb.auth.onAuthStateChange(()=>{setTimeout(updateSession,0)});
updateSession();
