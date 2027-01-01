/* VIDORA — demonstracyjny panel. Przed publikacją przeczytaj README.md. */
const ADMIN_PASSWORD = "zmien-to-haslo"; // Zmień przed lokalnym testem. To NIE jest bezpieczne uwierzytelnianie.
const STORAGE_KEY = "vidora_videos_v1";
const starterVideos = [
  {id:"demo1",title:"Witaj w VIDORA",category:"Zapowiedzi",date:"2027-01-01",url:"https://www.youtube.com/watch?v=jfKfPfyJRdk",description:"To przykładowa publikacja. Zaloguj się do panelu administratora, aby dodać własne materiały.",thumb:""},
  {id:"demo2",title:"Jak korzystać z biblioteki?",category:"Poradniki",date:"2027-01-01",url:"https://www.youtube.com/watch?v=aqz-KE-bpKQ",description:"Przykładowy materiał wideo. Możesz go edytować lub usunąć w panelu.",thumb:""}
];
let videos = loadVideos();
let activeCategory = "Wszystkie";
const $ = id => document.getElementById(id);
function loadVideos(){try{const saved=localStorage.getItem(STORAGE_KEY);return saved?JSON.parse(saved):starterVideos.slice()}catch{return starterVideos.slice()}}
function saveVideos(){localStorage.setItem(STORAGE_KEY,JSON.stringify(videos))}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function videoId(url){try{const u=new URL(url);if(u.hostname.includes("youtu.be"))return u.pathname.slice(1);if(u.hostname.includes("youtube.com"))return u.searchParams.get("v")||u.pathname.split("/").filter(Boolean).pop();return null}catch{return null}}
function thumbFor(v){return v.thumb||`https://img.youtube.com/vi/${videoId(v.url)||""}/hqdefault.jpg`}
function dateLabel(d){if(!d)return "";return new Date(d+"T12:00:00").toLocaleDateString("pl-PL",{day:"2-digit",month:"long",year:"numeric"})}
function render(){
  const categories=["Wszystkie",...new Set(videos.map(v=>v.category).filter(Boolean))];
  $("filters").innerHTML=categories.map(c=>`<button class="filter ${c===activeCategory?"active":""}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
  const q=$("searchInput").value.trim().toLowerCase();
  const shown=videos.filter(v=>(activeCategory==="Wszystkie"||v.category===activeCategory)&&`${v.title} ${v.description} ${v.category}`.toLowerCase().includes(q)).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  $("videoGrid").innerHTML=shown.map(v=>`<article class="video-card" data-open="${escapeHtml(v.id)}"><div class="thumb"><img loading="lazy" src="${escapeHtml(thumbFor(v))}" alt=""><span class="play-small">▶</span><span class="duration-tag">WIDEO</span></div><div class="card-body"><div class="card-meta"><span class="category-tag">${escapeHtml(v.category)}</span><span>${dateLabel(v.date)}</span></div><h3>${escapeHtml(v.title)}</h3><p>${escapeHtml(v.description||"Obejrzyj materiał wideo.")}</p></div></article>`).join("");
  $("emptyState").hidden=shown.length>0;
  $("videoCount").textContent=`${videos.length} ${videos.length===1?"materiał":videos.length<5?"materiały":"materiałów"}`;
  $("adminCount").textContent=`${videos.length} pozycji`;
  $("adminList").innerHTML=videos.map(v=>`<div class="admin-item"><img src="${escapeHtml(thumbFor(v))}" alt=""><div class="admin-item-info"><b>${escapeHtml(v.title)}</b><span>${escapeHtml(v.category)} · ${dateLabel(v.date)}</span></div><button data-edit="${escapeHtml(v.id)}">Edytuj</button><button class="delete" data-delete="${escapeHtml(v.id)}">Usuń</button></div>`).join("")||'<p class="hint">Brak materiałów.</p>';
}
function openModal(id){$(id).hidden=false;document.body.style.overflow="hidden"}
function closeModal(id){$(id).hidden=true;document.body.style.overflow=""}
function openWatch(v){const id=videoId(v.url);if(!id){alert("Ten odtwarzacz obsługuje obecnie adresy YouTube.");return}$("playerWrap").innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1" title="${escapeHtml(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;$("watchCategory").textContent=v.category;$("watchTitle").textContent=v.title;$("watchDescription").textContent=v.description||"";openModal("watchModal")}
function resetForm(){$("videoForm").reset();$("editId").value="";$("videoDate").value=new Date().toISOString().slice(0,10);$("saveVideo").textContent="Opublikuj materiał";$("cancelEdit").hidden=true}
$("year").textContent=new Date().getFullYear();$("videoDate").value=new Date().toISOString().slice(0,10);
$("adminOpen").onclick=()=>{openModal("adminModal");$("loginPanel").hidden=false;$("managePanel").hidden=true;$("adminPassword").focus()};
$("adminClose").onclick=()=>closeModal("adminModal");$("watchClose").onclick=()=>{$("playerWrap").innerHTML="";closeModal("watchModal")};
$("adminModal").onclick=e=>{if(e.target===$("adminModal"))closeModal("adminModal")};$("watchModal").onclick=e=>{if(e.target===$("watchModal")){$("playerWrap").innerHTML="";closeModal("watchModal")}};
$("loginBtn").onclick=()=>{if($("adminPassword").value===ADMIN_PASSWORD){$("loginPanel").hidden=true;$("managePanel").hidden=false;$("loginError").hidden=true;render()}else $("loginError").hidden=false};
$("adminPassword").addEventListener("keydown",e=>{if(e.key==="Enter")$("loginBtn").click()});
$("logoutBtn").onclick=()=>{resetForm();$("managePanel").hidden=true;$("loginPanel").hidden=false;$("adminPassword").value=""};
$("searchInput").oninput=render;
$("filters").onclick=e=>{const b=e.target.closest("[data-category]");if(b){activeCategory=b.dataset.category;render()}};
$("videoGrid").onclick=e=>{const card=e.target.closest("[data-open]");if(card){const v=videos.find(x=>x.id===card.dataset.open);if(v)openWatch(v)}};
$("videoForm").onsubmit=e=>{e.preventDefault();const id=$("editId").value;const item={id:id||`v${Date.now()}`,title:$("videoTitle").value.trim(),category:$("videoCategory").value.trim(),date:$("videoDate").value,url:$("videoUrl").value.trim(),description:$("videoDescription").value.trim(),thumb:$("videoThumb").value.trim()};if(!videoId(item.url)){alert("Wklej prawidłowy link do filmu YouTube.");return}if(id){videos=videos.map(v=>v.id===id?item:v)}else videos.push(item);saveVideos();resetForm();render()};
$("cancelEdit").onclick=resetForm;
$("adminList").onclick=e=>{const edit=e.target.closest("[data-edit]");const del=e.target.closest("[data-delete]");if(edit){const v=videos.find(x=>x.id===edit.dataset.edit);if(!v)return;$("editId").value=v.id;$("videoTitle").value=v.title;$("videoCategory").value=v.category;$("videoDate").value=v.date;$("videoUrl").value=v.url;$("videoDescription").value=v.description||"";$("videoThumb").value=v.thumb||"";$("saveVideo").textContent="Zapisz zmiany";$("cancelEdit").hidden=false;$("videoTitle").focus()}if(del&&confirm("Usunąć ten materiał?")){videos=videos.filter(v=>v.id!==del.dataset.delete);saveVideos();render()}};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal("adminModal");$("playerWrap").innerHTML="";closeModal("watchModal")}});
render();
