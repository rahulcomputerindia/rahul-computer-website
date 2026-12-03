import { loadActivePublicServices } from "./service-catalogue.js";

document.getElementById('menu')?.addEventListener('click',()=>document.getElementById('links')?.classList.toggle('open'));

const grid=document.getElementById('serviceGrid');
const popularGrid=document.getElementById('popularServiceGrid');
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

loadActivePublicServices().then(renderDynamicServices).catch(error=>{
 console.error("Public service catalogue could not be loaded:",error);
 [grid,popularGrid].filter(Boolean).forEach(target=>{
  target.replaceChildren();
  const note=document.createElement("p");
  note.className=target===grid?"empty-services":"quick-loading";
  note.textContent="सेवाओं की सूची लोड नहीं हो सकी। कृपया पेज दोबारा खोलें।";
  target.appendChild(note);
 });
});
