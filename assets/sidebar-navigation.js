(function(){
"use strict";
const page=document.body.dataset.sidebarPage||location.pathname.split("/").pop().replace(".html","");
const configs={
index:[["▦","उपलब्ध सेवाएँ","#services"],["ℹ","हमारे बारे में","#about"],["☎","संपर्क करें","footer"]],
account:[["▣","डैशबोर्ड","dashboard"],["▦","मेरी सेवाएँ","services"],["♙","मेरा प्रोफाइल","profile"],["₹","मेरे भुगतान","payments"],["▤","मेरे आवेदन और Tracking","applications"]],
services:[["⌕","सेवा खोजें","#search"],["▦","सेवा श्रेणियाँ","#filters"],["▤","सभी सेवाएँ","#services"]],
"apply-new-pan":[["1","आवेदन विवरण","#f",0],["2","आवेदन सेव करें और भुगतान","#f",1]],
apply:[["▤","ऑनलाइन आवेदन फॉर्म",".hero"]],
login:[["↪","Login","#loginTab"],["＋","नया अकाउंट","#registerTab"]],
"api-test":[["⚙","Firebase API Test","h3"]],
"photo-pdf":[["▧","JPG से PDF","#tabJpg"],["✂","PAN Photo & Signature","#tabPan"],["▣","Advanced Photo Editor","#tabAdvanced"],["▤","PDF से JPG","#tabPdf"]],
"resume-maker":[["✎","जानकारी भरें","#formPanel"],["▣","Resume Preview","#previewPanel"]],
terms:[["§","नियम एवं शर्तें","main"]],
privacy:[["♧","गोपनीयता नीति","main"]]
};
if(page==="admin")return;
const items=configs[page]||[];
const header=document.querySelector("header");if(!header)return;const host=header.querySelector(".header-inner,.topin,.top,.brand-row,.nav,.wrap")||header;host.classList.add("rc-menu-host");const btn=document.createElement("button");btn.id="rcSidebarToggle";btn.type="button";btn.setAttribute("aria-label","मेन्यू खोलें");btn.setAttribute("aria-expanded","false");btn.textContent="☰";
const overlay=document.createElement("div");overlay.id="rcSidebarOverlay";
const side=document.createElement("nav");side.id="rcSidebar";side.setAttribute("aria-label","पेज मेन्यू");
const head=document.createElement("div");head.className="rc-side-head";
const title=document.createElement("div");title.className="rc-side-title";title.textContent="इस पेज का मेन्यू";
const close=document.createElement("button");close.className="rc-side-close";close.type="button";close.setAttribute("aria-label","मेन्यू बंद करें");close.textContent="×";
head.append(title,close);side.append(head);
function shut(){document.body.classList.remove("rc-sidebar-open");btn.setAttribute("aria-expanded","false")}
function open(){document.body.classList.add("rc-sidebar-open");btn.setAttribute("aria-expanded","true")}
function activate(item){
const target=item[2];
if(page==="account"){
const allSections=[...document.querySelectorAll("main.container > section")];
allSections.forEach(s=>s.hidden=true);
const sections=[...document.querySelectorAll("main.container > section.section")];
const welcome=document.querySelector("main.container > .welcome"),stats=document.querySelector("main.container > .stats");
if(target==="dashboard"){if(welcome)welcome.hidden=false;if(stats)stats.hidden=false}
else{
const map={services:0,profile:1,payments:2,applications:3};
if(sections[map[target]])sections[map[target]].hidden=false;
}
window.scrollTo({top:0,behavior:"smooth"});
}else if(page==="apply-new-pan"){
if(typeof window.show==="function")window.show(item[3]||0);
}else if(page==="login"){
const el=document.querySelector(target);if(el)el.click();
}else if(page==="photo-pdf"){
const el=document.querySelector(target);if(el)el.click();
}else if(page==="resume-maker"){
if(target==="#previewPanel"){const b=document.getElementById("showPreview");if(b)b.click()}
else if(target==="#formPanel"){const b=document.getElementById("editForm");if(b)b.click()}
}else{
let el=target.startsWith("#")?document.querySelector(target):document.querySelector(target);
if(el&&!el.hidden){el.scrollIntoView({behavior:"smooth",block:"start"})}
}
shut();
}
items.forEach((item,i)=>{const b=document.createElement("button");b.type="button";b.className="rc-side-link";b.innerHTML="<span aria-hidden='true'></span><span></span>";b.children[0].textContent=item[0];b.children[1].textContent=item[1];b.addEventListener("click",()=>activate(item));side.append(b)});
const home=document.createElement("a");home.className="rc-side-link rc-side-home";home.href="index.html";home.innerHTML="<span aria-hidden='true'>⌂</span><span>होम पेज पर जाएँ</span>";side.append(home);
btn.addEventListener("click",open);close.addEventListener("click",shut);overlay.addEventListener("click",shut);
document.addEventListener("keydown",e=>{if(e.key==="Escape")shut()});
host.insertBefore(btn,host.firstChild);document.body.append(overlay,side);
if(page==="account"){
const allSections=[...document.querySelectorAll("main.container > section")];allSections.forEach(s=>s.hidden=true);
const w=document.querySelector("main.container > .welcome"),st=document.querySelector("main.container > .stats");if(w)w.hidden=false;if(st)st.hidden=false;
}
})();