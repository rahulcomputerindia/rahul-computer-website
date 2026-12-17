(function(){
"use strict";
const page=document.body.dataset.sidebarPage||location.pathname.split("/").pop().replace(".html","");
if(page==="admin"||page==="index")return;
const configs={
account:[["▣","डैशबोर्ड","dashboard"],["▦","मेरी सेवाएँ","services"],["♙","मेरा प्रोफाइल","profile"],["₹","मेरे भुगतान","payments"],["▤","मेरे आवेदन और Tracking","applications"]],
services:[["⌕","सेवा खोजें","#search"],["▦","सेवा श्रेणियाँ","#filters"],["▤","सभी सेवाएँ","#services"]],
"apply-new-pan":[["1","आवेदन विवरण","pan-step-0"],["2","आवेदन सेव करें और भुगतान","pan-step-1"]],
apply:[["▤","ऑनलाइन आवेदन फॉर्म",".hero"]],
login:[["↪","Login","#loginTab"],["＋","नया अकाउंट","#registerTab"]],
"api-test":[["⚙","Firebase API Test","h3"]],
"photo-pdf":[["▧","JPG से PDF","#tabJpg"],["✂","PAN Photo & Signature","#tabPan"],["▣","Advanced Photo Editor","#tabAdvanced"],["▤","PDF से JPG","#tabPdf"]],
"resume-maker":[["✎","जानकारी भरें","resume-form"],["▣","Resume Preview","resume-preview"]],
terms:[["§","नियम एवं शर्तें","main"]],
privacy:[["♧","गोपनीयता नीति","main"]]
};
const items=configs[page]||[];
const header=document.querySelector("header");
if(!header)return;
const hostMap={account:".header-inner",services:".top",apply:".brand-row",login:".wrap","api-test":".wrap.nav","photo-pdf":".wrap.nav","resume-maker":".topin","apply-new-pan":".wrap",terms:".wrap.nav",privacy:".wrap.nav"};
const host=header.querySelector(hostMap[page]||".wrap")||header;
const toggle=document.createElement("button");
toggle.type="button";toggle.id="sidebarToggle";toggle.className="sidebar-toggle";
toggle.setAttribute("aria-label","मेन्यू खोलें");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰";
const overlay=document.createElement("div");overlay.className="sidebar-overlay";overlay.id="sidebarOverlay";
const side=document.createElement("aside");side.className="admin-sidebar";side.id="adminSidebar";
side.setAttribute("aria-label","Page navigation");side.setAttribute("aria-hidden","true");
side.innerHTML='<div class="sidebar-head"><div><strong>RAHUL COMPUTER’S</strong><small>Navigation</small></div><button type="button" id="sidebarClose" aria-label="मेन्यू बंद करें">✕</button></div><nav class="sidebar-nav"></nav><div class="sidebar-foot">🔐 सुरक्षित Navigation<br><small>RAHUL COMPUTER’S • Online Services</small></div>';
const nav=side.querySelector(".sidebar-nav");
function closeSidebar(){document.body.classList.remove("sidebar-open");side.setAttribute("aria-hidden","true");toggle.setAttribute("aria-expanded","false")}
function openSidebar(){document.body.classList.add("sidebar-open");side.setAttribute("aria-hidden","false");toggle.setAttribute("aria-expanded","true")}
function activate(target){
 if(page==="account"){
  const sections=[...document.querySelectorAll("main.container > section.section")];
  sections.forEach(s=>s.hidden=true);
  const welcome=document.querySelector("main.container > .welcome"),stats=document.querySelector("main.container > .stats");
  if(target==="dashboard"){if(welcome)welcome.hidden=false;if(stats)stats.hidden=false}
  else{const map={services:0,profile:1,payments:2,applications:3};if(sections[map[target]])sections[map[target]].hidden=false}
  window.scrollTo({top:0,behavior:"smooth"});
 }else if(page==="apply-new-pan"){if(typeof window.show==="function")window.show(target==="pan-step-1"?1:0)}
 else if(page==="login"||page==="photo-pdf"){const el=document.querySelector(target);if(el)el.click()}
 else if(page==="resume-maker"){const b=document.getElementById(target==="resume-preview"?"showPreview":"editForm");if(b)b.click()}
 else{const el=document.querySelector(target==="main"?"main":target);if(el&&!el.hidden)el.scrollIntoView({behavior:"smooth",block:"start"})}
 closeSidebar();
}
items.forEach(item=>{const b=document.createElement("button");b.type="button";b.className="sidebar-link";b.innerHTML='<span></span><span></span>';b.children[0].textContent=item[0];b.children[1].textContent=item[1];b.addEventListener("click",()=>activate(item[2]));nav.appendChild(b)});
const divider=document.createElement("div");divider.className="sidebar-divider";nav.appendChild(divider);
const home=document.createElement("a");home.className="sidebar-link";home.href="index.html";home.innerHTML='<span>🏠</span><span>होम पेज</span>';nav.appendChild(home);
toggle.addEventListener("click",openSidebar);
side.querySelector("#sidebarClose").addEventListener("click",closeSidebar);
overlay.addEventListener("click",closeSidebar);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSidebar()});
host.insertBefore(toggle,host.firstChild);
document.body.append(overlay,side);
if(page==="account"){
 const sections=[...document.querySelectorAll("main.container > section.section")];sections.forEach(s=>s.hidden=true);
 const welcome=document.querySelector("main.container > .welcome"),stats=document.querySelector("main.container > .stats");
 if(welcome)welcome.hidden=false;if(stats)stats.hidden=false;
}
})();