import { loadActivePublicServices } from "./service-catalogue.js";

document.getElementById('menu')?.addEventListener('click',()=>document.getElementById('links')?.classList.toggle('open'));

const grid=document.getElementById('serviceGrid');

const search=document.getElementById('search');

function serviceHref(item){
 if(item.route)return item.route;
 if(item.applyEnabled)return "apply.html?service="+encodeURIComponent(item.name||"");
 return "https://wa.me/919752039020?text="+encodeURIComponent("नमस्ते, मुझे "+(item.name||"इस सेवा")+" के बारे में जानकारी चाहिए।");
}
function filterCards(){
 const q=(search?.value||"").trim().toLowerCase();
 document.querySelectorAll('.service-card').forEach(card=>{
  card.style.display=card.innerText.toLowerCase().includes(q)?'':'none';
 });
}
function makeServiceCard(item){
 const card=document.createElement("article");
 card.className="service-card";
 card.dataset.cat=item.category||"";
 const icon=document.createElement("div");
 icon.className="service-icon";
 icon.textContent=item.icon||"📌";
 const title=document.createElement("h3");
 title.textContent=item.name||"सेवा";
 const desc=document.createElement("p");
 desc.textContent=item.description||"सेवा संबंधी सहायता";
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
function renderDynamicServices(items){
 if(grid){
  grid.replaceChildren();
  if(!items.length){
   const note=document.createElement("p");
   note.className="empty-services";
   note.textContent="फिलहाल कोई सक्रिय सेवा उपलब्ध नहीं है। कृपया बाद में देखें या हमसे संपर्क करें।";
   grid.appendChild(note);
  }else items.forEach(item=>grid.appendChild(makeServiceCard(item)));
  filterCards();
 }
 if(popularGrid){
  popularGrid.replaceChildren();
  const popular=items.filter(item=>item.status!=="Coming Soon").slice(0,4);
  if(!popular.length){
   const note=document.createElement("div");
   note.className="quick-loading";
   note.textContent="लोकप्रिय सेवाएँ जल्द यहाँ दिखाई देंगी।";
   popularGrid.appendChild(note);
  }else popular.forEach(item=>{
   const link=document.createElement("a");
   link.className="quick";
   link.href=serviceHref(item);
   const icon=document.createElement("i");
   icon.textContent=item.icon||"📌";
   const label=document.createElement("span");
   label.append(document.createTextNode(item.name||"सेवा"));
   const small=document.createElement("small");
   small.textContent=item.applyEnabled?"ऑनलाइन आवेदन":"सेवा जानकारी";
   label.appendChild(small);
   link.append(icon,label);
   popularGrid.appendChild(link);
  });
 }
}
search?.addEventListener('input',filterCards);

loadActivePublicServices().then(items=>{renderDynamicServices(items);setupPosters(items);}).catch(error=>{
 console.error("Public service catalogue could not be loaded:",error);
 [grid,popularGrid].filter(Boolean).forEach(target=>{
  target.replaceChildren();
  const note=document.createElement("p");
  note.className=target===grid?"empty-services":"quick-loading";
  note.textContent="सेवाओं की सूची लोड नहीं हो सकी। कृपया पेज दोबारा खोलें।";
  target.appendChild(note);
 });
});

const posterTrack=document.getElementById("posterTrack"),posterDots=document.getElementById("posterDots"),posterSlider=document.getElementById("posterSlider");
let posterIndex=0,posterTimer=null,posterSlides=[];
function showPoster(n){if(!posterSlides.length)return;posterIndex=(n+posterSlides.length)%posterSlides.length;posterTrack.style.transform="translateX(-"+posterIndex*100+"%)";posterDots.querySelectorAll("button").forEach((b,i)=>b.classList.toggle("active",i===posterIndex));}
function restartPosterTimer(){clearInterval(posterTimer);if(posterSlides.length>1)posterTimer=setInterval(()=>showPoster(posterIndex+1),5000);}
function setupPosters(items){
 if(!posterTrack||!posterDots)return;
 const welcome=document.createElement("article");welcome.className="poster-slide poster-welcome";
 const wc=document.createElement("div");wc.className="poster-content";
 const wk=document.createElement("span");wk.className="poster-kicker";wk.textContent="RAHUL COMPUTER'S • DIGITAL SEVA";
 const wh=document.createElement("h1");wh.textContent="आपका हार्दिक स्वागत है!";
 const wh2=document.createElement("h2");wh2.textContent="आपकी डिजिटल जरूरतों का आसान समाधान";
 const wp=document.createElement("p");wp.textContent="ऑनलाइन आवेदन • दस्तावेज़ सहायता • आवेदन की स्थिति";
 const wa=document.createElement("a");wa.className="poster-cta";wa.href="#services";wa.textContent="उपलब्ध सेवाएँ देखें →";
 wc.append(wk,wh,wh2,wp,wa);const wm=document.createElement("div");wm.className="poster-side-mark";wm.textContent="RC";welcome.append(wc,wm);
 const serviceSlides=items.filter(x=>x.status!=="Coming Soon").slice(0,7).map((item,i)=>{
  const s=document.createElement("article");s.className="poster-slide poster-service poster-theme-"+(i%4);
  const c=document.createElement("div");c.className="poster-content";
  const k=document.createElement("span");k.className="poster-kicker";k.textContent="RAHUL COMPUTER'S • SERVICE SPOTLIGHT";
  const h=document.createElement("h1");h.textContent=item.name||"डिजिटल सेवा";
  const h2=document.createElement("h2");h2.textContent=item.description||"आपकी सुविधा के लिए सेवा सहायता";
  const p=document.createElement("p");p.textContent="आसान प्रक्रिया • व्यवस्थित आवेदन • स्थानीय सहायता";
  const a=document.createElement("a");a.className="poster-cta";a.href=serviceHref(item);a.textContent=item.applyEnabled?"इस सेवा के लिए आवेदन करें →":"सेवा की जानकारी लें →";
  c.append(k,h,h2,p,a);const m=document.createElement("div");m.className="poster-side-mark";m.textContent=item.icon||"RC";s.append(c,m);return s;
 });
 posterSlides=[welcome,...serviceSlides];posterTrack.replaceChildren(...posterSlides);posterDots.replaceChildren();
 posterSlides.forEach((_,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","पोस्टर "+(i+1));b.addEventListener("click",()=>{showPoster(i);restartPosterTimer();});posterDots.appendChild(b);});
 showPoster(0);restartPosterTimer();
}
document.getElementById("posterPrev")?.addEventListener("click",()=>{showPoster(posterIndex-1);restartPosterTimer();});
document.getElementById("posterNext")?.addEventListener("click",()=>{showPoster(posterIndex+1);restartPosterTimer();});
posterSlider?.addEventListener("mouseenter",()=>clearInterval(posterTimer));posterSlider?.addEventListener("mouseleave",restartPosterTimer);
let posterTouchX=0;posterSlider?.addEventListener("touchstart",e=>{posterTouchX=e.changedTouches[0].screenX;},{passive:true});
posterSlider?.addEventListener("touchend",e=>{const dx=e.changedTouches[0].screenX-posterTouchX;if(Math.abs(dx)>45){showPoster(posterIndex+(dx<0?1:-1));restartPosterTimer();}},{passive:true});
