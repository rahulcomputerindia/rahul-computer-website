import { loadActivePublicServices } from "./service-catalogue.js";\nimport { makeServiceIllustration } from "./service-icons.js";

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
function renderDynamicServices(items){
 if(!grid)return;
 grid.replaceChildren();
 if(!items.length){
  const note=document.createElement("p");
  note.className="empty-services";
  note.textContent="फिलहाल कोई सक्रिय सेवा उपलब्ध नहीं है। कृपया बाद में देखें या हमसे संपर्क करें।";
  grid.appendChild(note);
  return;
 }
 items.forEach(item=>{
  const card=document.createElement("article");
  card.className="service-card";
  card.dataset.cat=item.category||"";
  const icon=document.createElement("div");
  icon.className="service-icon";
  icon.appendChild(makeServiceIllustration(item.name||"सेवा"));
  const title=document.createElement("h3");
  title.textContent=item.name||"सेवा";
  const desc=document.createElement("p");
  desc.textContent=item.description||"सेवा संबंधी सहायता";
  const link=document.createElement("a");
  link.href=serviceHref(item);
  link.textContent=item.status==="Coming Soon"?"जल्द उपलब्ध होगा":(item.route?"टूल खोलें →":(item.applyEnabled?"आवेदन करें →":"जानकारी लें →"));
  if(item.status==="Coming Soon"){
   link.href="#";
   link.addEventListener("click",e=>e.preventDefault());
  }
  card.append(icon,title,desc,link);
  grid.appendChild(card);
 });
 filterCards();
}
search?.addEventListener('input',filterCards);

loadActivePublicServices().then(renderDynamicServices).catch(error=>{
 console.warn("Public catalogue unavailable; built-in homepage cards remain visible.",error);
 filterCards();
});
