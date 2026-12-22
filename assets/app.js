import { loadActivePublicServices, loadWelcomePopupSettings, DEFAULT_PUBLIC_SERVICES } from "./service-catalogue.js?v=instant-cache-20261221";
import { createServiceIcon } from "./service-icons.js?v=modern-filled-icons-20261221";
import { getApp, getApps } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js";

const grid=document.getElementById('serviceGrid');

const search=document.getElementById('search');

function serviceHref(item){
 const serviceName=String(item.name||"").trim();
 if(/^voter\s*id$/i.test(serviceName))return "apply.html?service=Voter%20ID";
 if(serviceName==="PAN Card" && item.status!=="Coming Soon")return "apply-new-pan.html?v=20261209";
 if(item.route)return item.route;
 if(item.applyEnabled)return "apply.html?service="+encodeURIComponent(serviceName);
 return "https://wa.me/919752039020?text="+encodeURIComponent("नमस्ते, मुझे "+(item.name||"इस सेवा")+" के बारे में जानकारी चाहिए।");
}
function filterCards(){
 const q=(search?.value||"").trim().toLowerCase();
 document.querySelectorAll('#serviceGrid .service-card').forEach(card=>{
  card.style.display=card.innerText.toLowerCase().includes(q)?'':'none';
 });
}
function makeServiceCard(item){
 const card=document.createElement("article");
 card.className="service-card";
 card.dataset.cat=item.category||"";
 const icon=createServiceIcon(item,"service-icon");
 const title=document.createElement("h3");
 title.textContent=item.name||"सेवा";
 const desc=document.createElement("p");
 desc.textContent=item.name==="PAN Card"
  ?"नया PAN आवेदन — मोबाइल से जानकारी भरें और दस्तावेज़ भेजें।"
  :(item.description||"सेवा संबंधी सहायता");
 const link=document.createElement("a");
 link.href=serviceHref(item);
 link.textContent=item.status==="Coming Soon"?"जल्द उपलब्ध होगा":(item.route?"टूल खोलें →":(item.applyEnabled?"आवेदन करें →":"जानकारी लें →"));
 if(item.status==="Coming Soon"){
  link.href="#";
  link.classList.add("disabled");
  link.addEventListener("click",e=>e.preventDefault());
 }
 card.append(icon,title,desc,link);
 return card;
}
function renderFeaturedServices(items){
 const target=document.getElementById("featuredServiceGrid");
 const section=document.getElementById("featuredServicesSection");
 if(!target||!section)return;
 const featured=items.filter(item=>Number(item.featuredOrder)>0).sort((a,b)=>Number(a.featuredOrder)-Number(b.featuredOrder)).slice(0,15);
 target.replaceChildren();
 section.hidden=!featured.length;
 featured.forEach(item=>{
  const card=makeServiceCard(item);
  card.classList.add("featured-service-card");
  target.appendChild(card);
 });
}
function renderDynamicServices(items){
 const featuredIds=new Set(items.filter(item=>Number(item.featuredOrder)>0).sort((a,b)=>Number(a.featuredOrder)-Number(b.featuredOrder)).slice(0,15).map(item=>item.id||item.name));
 const regularItems=items.filter(item=>!featuredIds.has(item.id||item.name));
 if(grid){
  grid.replaceChildren();
  if(!regularItems.length){
   const note=document.createElement("p");
   note.className="empty-services";
   note.textContent="अन्य सेवाएँ देखने के लिए सभी सेवाएँ पेज खोलें।";
   grid.appendChild(note);
  }else regularItems.forEach(item=>grid.appendChild(makeServiceCard(item)));
  filterCards();
 }
 renderFeaturedServices(items);
}
search?.addEventListener('input',filterCards);

const SPA_MAIN_SERVICES = [
 {name:"PAN Card",icon:"badge",subs:[
  ["New PAN Apply","add_circle","apply-new-pan.html?v=20261209"],
  ["PAN Correction","edit"],["Aadhaar to PAN Find","manage_search"],["Mobile to PAN","smartphone"],["PAN Details","assignment"],["PAN PDF","picture_as_pdf"]
 ]},
 {name:"Aadhaar Services",icon:"fingerprint"},
 {name:"Voter ID Services",icon:"how_to_vote",subs:[
  ["Voter PDF Download","picture_as_pdf"],["Voter Link Mobile","smartphone"]
 ]},
 {name:"Samagra Services",icon:"family_restroom",subs:[
  ["परिवार आईडी से विवरण","groups"],["आईडी मायके से ससुराल","home"],["आईडी रिकवर","manage_search"]
 ]},
 {name:"Income Certificate",icon:"request_quote"},
 {name:"Caste Certificate",icon:"verified_user"},
 {name:"Domicile Certificate",icon:"home_pin"},
 {name:"Birth Certificate",icon:"child_care"},
 {name:"Marriage Registration",icon:"favorite"},
 {name:"Ration Card",icon:"inventory_2"},
 {name:"Farmer ID",icon:"agriculture"},
 {name:"Ayushman Card",icon:"health_and_safety"},
 {name:"Photo & PDF Tools",icon:"photo_library",href:"photo-pdf.html"},
 {name:"Identity Card Cutter",icon:"badge",href:"identity-card-cutter.html"},
 {name:"PAN Photo & Signature",icon:"photo_camera",href:"photo-pdf.html?tool=pan"},
 {name:"Resume Maker",icon:"description",href:"resume-maker.html"}
];
function menuLink(label,icon,href,sub=false){
 const a=document.createElement("a");
 a.className=sub?"spa-subservice-link":"spa-service-link";
 a.href=href;
 const i=document.createElement("span");i.className="spa-menu-icon material-symbols-rounded";i.textContent=icon;
 const t=document.createElement("span");t.textContent=label;
 a.append(i,t);return a;
}
let spaServiceMenuBuilt=false;
function buildSpaServiceMenu(){
 const host=document.getElementById("spaServiceMenu");if(!host)return;
 spaServiceMenuBuilt=false;
 host.replaceChildren();
 host.appendChild(menuLink("Dashboard","dashboard","index.html"));
 SPA_MAIN_SERVICES.forEach(service=>{
  if(!service.subs){
   host.appendChild(menuLink(service.name,service.icon,service.href||("apply.html?service="+encodeURIComponent(service.name))));
   return;
  }
  const group=document.createElement("details");group.className="spa-service-group";
  const summary=document.createElement("summary");
  const icon=document.createElement("span");icon.className="spa-menu-icon material-symbols-rounded";icon.textContent=service.icon;
  const title=document.createElement("span");title.textContent=service.name;
  summary.append(icon,title);group.appendChild(summary);
  const subList=document.createElement("div");subList.className="spa-subservice-list";
  service.subs.forEach(([name,subIcon,href])=>{
   subList.appendChild(menuLink(name,subIcon,href||("apply.html?service="+encodeURIComponent(name)),true));
  });
  group.appendChild(subList);
  group.addEventListener("toggle",()=>{
   if(group.open)host.querySelectorAll("details.spa-service-group").forEach(other=>{if(other!==group)other.open=false;});
  });
  host.appendChild(group);
 });
 spaServiceMenuBuilt=true;
 appendSpaSidebarLogout();
}
let spaSidebarAuthUser=null;
function appendSpaSidebarLogout(){
 const host=document.getElementById("spaServiceMenu");if(!host||!spaServiceMenuBuilt)return;
 const existing=host.querySelector(".spa-logout");if(existing)existing.remove();
 if(!spaSidebarAuthUser)return;
 const app=getApps().length?getApp():null;if(!app)return;
 const auth=getAuth(app);
 const logout=document.createElement("button");logout.type="button";logout.className="spa-logout spa-service-link";
 const li=document.createElement("span");li.className="spa-menu-icon material-symbols-rounded";li.textContent="logout";
 const lt=document.createElement("span");lt.textContent="Logout";logout.append(li,lt);
 logout.addEventListener("click",async()=>{
  if(!confirm("क्या आप Logout करना चाहते हैं?"))return;
  logout.disabled=true;logout.textContent="Logout हो रहा है...";
  try{await signOut(auth);location.replace("login.html");}
  catch(error){console.error("Sidebar logout failed:",error);alert("Logout नहीं हुआ। कृपया दोबारा प्रयास करें।");logout.disabled=false;logout.replaceChildren(li,lt);}
 });
 host.appendChild(logout);
}
function setupSidebarAccountMenu(){
 const host=document.getElementById("spaAccountMenu");if(!host)return;
 try{
  const app=getApps().length?getApp():null;
  if(!app)throw new Error("Firebase app is not initialized");
  const auth=getAuth(app);
  const ADMIN_UID="Fe7XhLLbCGdJ0d9KtqSkqiCNTQG3";
  onAuthStateChanged(auth,user=>{
   spaSidebarAuthUser=user;
   const accountLink=document.querySelector(".spa-account-link");if(accountLink)accountLink.href=user?(user.uid===ADMIN_UID?"admin.html":"account.html"):"login.html";
   host.replaceChildren();
   const add=(label,icon,href,admin=false)=>{
    const a=document.createElement("a");a.href=href;
    const i=document.createElement("span");i.className="spa-menu-icon material-symbols-rounded";i.textContent=icon;
    const t=document.createElement("span");t.textContent=label;a.append(i,t);
    if(admin){a.target="_blank";a.rel="noopener";}
    host.appendChild(a);
   };
   if(!user){
    add("Customer A/C Login","account_circle","login.html");
    add("Admin Login","admin_panel_settings","admin.html",true);
   }else if(user.uid===ADMIN_UID){
    add("Admin Dashboard","space_dashboard","admin.html",true);
   }
   appendSpaSidebarLogout();
  },error=>console.error("Sidebar authentication state unavailable:",error));
 }catch(error){console.error("Sidebar authentication could not start:",error);host.textContent="अकाउंट विकल्प अभी उपलब्ध नहीं हैं।";}
}
const ACTIVE_SERVICES_CACHE_KEY="rahul-active-public-services-v1";
function readCachedActiveServices(){
 try{
  const saved=JSON.parse(localStorage.getItem(ACTIVE_SERVICES_CACHE_KEY)||"null");
  return Array.isArray(saved?.items)?saved.items:null;
 }catch(error){return null;}
}
function saveCachedActiveServices(items){
 try{localStorage.setItem(ACTIVE_SERVICES_CACHE_KEY,JSON.stringify({savedAt:Date.now(),items}));}
 catch(error){console.warn("Active service cache unavailable:",error);}
}
function hasUsableServiceItems(items){
 return Array.isArray(items)&&items.some(item=>item&&typeof item.name==="string"&&item.name.trim());
}
const cachedItems=readCachedActiveServices();
const cachedActiveServices=hasUsableServiceItems(cachedItems)?cachedItems.filter(item=>item&&typeof item.name==="string"&&item.name.trim()):null;
if(cachedActiveServices){
 renderDynamicServices(cachedActiveServices);
 setupPosters(cachedActiveServices);
}
const activeServicesPromise=loadActivePublicServices();
setupSidebarAccountMenu();
buildSpaServiceMenu();

const welcomeSettingsPromise=loadWelcomePopupSettings().catch(error=>{
 console.error("Welcome popup settings unavailable:",error);
 return null;
});
activeServicesPromise.then(items=>{
 const usableItems=hasUsableServiceItems(items)?items.filter(item=>item&&typeof item.name==="string"&&item.name.trim()):[];
 if(usableItems.length){
  renderDynamicServices(usableItems);
  setupPosters(usableItems);
  saveCachedActiveServices(usableItems);
 }else{
  console.warn("Public service catalogue was empty; keeping the last usable services for the hero slider.");
  renderDynamicServices([]);
  setupPosters(cachedActiveServices||DEFAULT_PUBLIC_SERVICES);
 }
 buildSpaServiceMenu();
}).catch(error=>{
 console.error("Public service catalogue could not be loaded:",error);
 if(!cachedActiveServices&&grid){
  grid.replaceChildren();
  const note=document.createElement("p");
  note.className="empty-services";
  note.textContent="सेवाओं की सूची लोड नहीं हो सकी। कृपया पेज दोबारा खोलें।";
  grid.appendChild(note);
 }
 if(!cachedActiveServices)setupPosters(DEFAULT_PUBLIC_SERVICES);
});
Promise.allSettled([activeServicesPromise,welcomeSettingsPromise]).then(([servicesResult,settingsResult])=>{
 const items=servicesResult.status==="fulfilled"?servicesResult.value:(cachedActiveServices||[]);
 const settings=settingsResult.status==="fulfilled"?settingsResult.value:null;
 setupWelcomePopup(items,settings);
});


function setupWelcomePopup(items,settings){
 const currentPath=window.location.pathname;
 const directSpaRoute=new URLSearchParams(window.location.search).get("spa-route");
 if(directSpaRoute){
  const routedPath=new URL(directSpaRoute,window.location.origin).pathname;
  if(routedPath!=="/"&&!routedPath.endsWith("/index.html"))return;
 }
 if(currentPath!=="/"&&!currentPath.endsWith("/index.html"))return;
 const modal=document.getElementById("welcomeModal");
 const list=document.getElementById("welcomeServiceList");
 const count=document.getElementById("welcomeServiceCount");
 const messageList=document.getElementById("welcomeMessageList");
 if(!modal||!list||!count||!messageList)return;
 if(settings&&settings.enabled===false)return;
 const selectedIds=Array.isArray(settings?.selectedServiceIds)?new Set(settings.selectedServiceIds):null;
 const available=items.filter(item=>String(item.status||"").trim().toLowerCase()!=="coming soon"&&(!selectedIds||selectedIds.has(item.id)));
 list.replaceChildren();
 count.textContent="हमारी चुनी हुई सेवाएँ ("+available.length+")";
 if(!available.length){
  const empty=document.createElement("p");empty.textContent="फिलहाल कोई सक्रिय सेवा उपलब्ध नहीं है।";list.appendChild(empty);
 }else{
  available.forEach(item=>{
   const row=document.createElement("article");row.className="welcome-service-item";
   const icon=createServiceIcon(item,"service-icon");
   const copy=document.createElement("div");copy.className="welcome-service-copy";
   const name=document.createElement("b");name.textContent=item.name||"डिजिटल सेवा";
   const desc=document.createElement("small");desc.textContent=item.name==="PAN Card"?"नया PAN आवेदन और दस्तावेज़ सहायता":(item.description||"सेवा संबंधी सहायता");
   const link=document.createElement("a");link.href=serviceHref(item);
   link.textContent=item.route?"टूल खोलें":(item.applyEnabled?"आवेदन करें":"जानकारी लें");
   copy.append(name,desc);row.append(icon,copy,link);list.appendChild(row);
  });
 }
 messageList.replaceChildren();
 (Array.isArray(settings?.messages)?settings.messages:[]).filter(m=>m&&m.active!==false&&String(m.title||"").trim()&&String(m.body||"").trim()).forEach(message=>{
  const card=document.createElement("article");card.className="welcome-admin-message";
  const title=document.createElement("strong");title.textContent=message.title;
  const body=document.createElement("p");body.textContent=message.body;
  card.append(title,body);messageList.appendChild(card);
 });
 modal.hidden=false;
 modal.setAttribute("aria-hidden","false");
 document.body.style.overflow="hidden";
 const close=()=>{
  modal.hidden=true;modal.setAttribute("aria-hidden","true");document.body.style.overflow="";
 };
 modal.querySelectorAll("[data-welcome-close]").forEach(el=>el.addEventListener("click",close));
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)close();});
}

const posterTrack=document.getElementById("posterTrack"),posterDots=document.getElementById("posterDots"),posterSlider=document.getElementById("posterSlider");
let posterIndex=0,posterTimer=null,posterSlides=[];
function showPoster(n){if(!posterSlides.length)return;posterIndex=(n+posterSlides.length)%posterSlides.length;posterTrack.style.transform="translateX(-"+posterIndex*100+"%)";posterDots.querySelectorAll("button").forEach((b,i)=>b.classList.toggle("active",i===posterIndex));}
function restartPosterTimer(){clearTimeout(posterTimer);posterTimer=null;if(posterSlides.length>1){const tick=()=>{showPoster(posterIndex+1);posterTimer=setTimeout(tick,5000);};posterTimer=setTimeout(tick,5000);}}
function setupPosters(items){
 if(!posterTrack||!posterDots)return;
 const welcome=document.createElement("article");welcome.className="poster-slide poster-welcome";
 const wc=document.createElement("div");wc.className="poster-content";
 const wk=document.createElement("span");wk.className="poster-kicker";wk.textContent="RAHUL COMPUTER'S  |  DIGITAL SEVA";
 const wh=document.createElement("h1");wh.textContent="डिजिटल सेवाएँ, अब और भी आसान";
 const wh2=document.createElement("h2");wh2.textContent="आपका स्वागत है RAHUL COMPUTER'S में";
 const wp=document.createElement("p");wp.textContent="ऑनलाइन आवेदन • दस्तावेज़ सहायता • आवेदन की स्थिति";
 const wa=document.createElement("a");wa.className="poster-cta";wa.href="#services";wa.textContent="सभी सेवाएँ देखें";
 const wm=document.createElement("div");wm.className="poster-art";wm.setAttribute("aria-hidden","true");
 const wmi=document.createElement("span");wmi.className="poster-art-icon";wmi.textContent="RC";
 const wmc=document.createElement("span");wmc.className="poster-art-caption";wmc.textContent="YOUR DIGITAL SERVICE PARTNER";
 wm.append(wmi,wmc);wc.append(wk,wh,wh2,wp,wa);welcome.append(wc,wm);
 const eligibleItems=items.filter(x=>x&&x.status!=="Coming Soon"&&typeof x.name==="string"&&x.name.trim());

 const posterItems=eligibleItems.length?eligibleItems:DEFAULT_PUBLIC_SERVICES;

 const serviceSlides=posterItems.slice(0,7).map((item,i)=>{
  const s=document.createElement("article");s.className="poster-slide poster-service poster-theme-"+(i%4);
  const c=document.createElement("div");c.className="poster-content";
  const top=document.createElement("div");top.className="poster-topline";
  const k=document.createElement("span");k.className="poster-kicker";k.textContent="RAHUL COMPUTER'S  |  DIGITAL SERVICE";
  const num=document.createElement("span");num.className="poster-number";num.textContent="0"+(i+1);top.append(k,num);
  const icon=createServiceIcon(item,"poster-service-icon");
  const h=document.createElement("h1");h.textContent=item.name||"डिजिटल सेवा";
  const h2=document.createElement("h2");h2.textContent=item.description||"आपकी सुविधा के लिए विश्वसनीय सेवा सहायता";
  const p=document.createElement("p");p.textContent="सरल प्रक्रिया  •  स्पष्ट जानकारी  •  स्थानीय सहायता";
  const a=document.createElement("a");a.className="poster-cta";a.href=serviceHref(item);a.textContent=item.applyEnabled?"अभी आवेदन करें  →":"सेवा की जानकारी लें  →";
  c.append(top,icon,h,h2,p,a);
  const art=document.createElement("div");art.className="poster-art";art.setAttribute("aria-hidden","true");
  const ai=createServiceIcon(item,"poster-art-icon");
  const ac=document.createElement("span");ac.className="poster-art-caption";ac.textContent="RAHUL COMPUTER'S";art.append(ai,ac);
  s.append(c,art);return s;
 });
 posterSlides=[welcome,...serviceSlides];posterTrack.replaceChildren(...posterSlides);posterDots.replaceChildren();
 posterSlides.forEach((_,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","पोस्टर "+(i+1));b.addEventListener("click",()=>{showPoster(i);restartPosterTimer();});posterDots.appendChild(b);});
 showPoster(0);restartPosterTimer();
}
posterSlider?.addEventListener("mouseleave",restartPosterTimer);
window.addEventListener("pageshow",()=>{if(posterSlides.length>1&&!posterTimer)restartPosterTimer();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&posterSlides.length>1&&!posterTimer)restartPosterTimer();});
let posterTouchX=0;posterSlider?.addEventListener("touchstart",e=>{posterTouchX=e.changedTouches[0].screenX;},{passive:true});
posterSlider?.addEventListener("touchend",e=>{const dx=e.changedTouches[0].screenX-posterTouchX;if(Math.abs(dx)>45){showPoster(posterIndex+(dx<0?1:-1));restartPosterTimer();}},{passive:true});
