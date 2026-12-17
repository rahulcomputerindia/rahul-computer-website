(function(){
"use strict";
const page=document.body.dataset.sidebarPage;
const menus={
account:[["▣","डैशबोर्ड","dashboard"],["▦","मेरी सेवाएँ","services"],["♙","मेरा प्रोफाइल","profile"],["₹","मेरे भुगतान","payments"],["▤","मेरे आवेदन और Tracking","applications"]],
services:[["⌕","सेवा खोजें","#search"],["▦","सेवा श्रेणियाँ","#filters"],["▤","सभी सेवाएँ","#services"]],
"apply-new-pan":[["1","आवेदन विवरण","pan-step-0"],["2","आवेदन सेव करें और भुगतान","pan-step-1"]],
apply:[["▤","ऑनलाइन आवेदन फॉर्म",".hero"]],login:[["↪","Login","#loginTab"],["＋","नया अकाउंट","#registerTab"]],
"api-test":[["⚙","Firebase API Test","h3"]],
"photo-pdf":[["▧","JPG से PDF","#tabJpg"],["✂","PAN Photo & Signature","#tabPan"],["▣","Advanced Photo Editor","#tabAdvanced"],["▤","PDF से JPG","#tabPdf"]],
"resume-maker":[["✎","जानकारी भरें","resume-form"],["▣","Resume Preview","resume-preview"]],
terms:[["§","नियम एवं शर्तें","main"]],privacy:[["♧","गोपनीयता नीति","main"]]
};
if(!menus[page])return;
const header=document.querySelector("header");if(!header)return;
const selectors={account:".header-inner",services:".top",apply:".brand-row",login:".wrap","api-test":".wrap.nav","photo-pdf":".wrap.nav","resume-maker":".topin","apply-new-pan":".wrap",terms:".wrap.nav",privacy:".wrap.nav"};
const host=header.querySelector(selectors[page])||header;
const toggle=document.createElement("button");toggle.type="button";toggle.id="sidebarToggle";toggle.className="sidebar-toggle";toggle.setAttribute("aria-label","मेन्यू खोलें");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰";
const overlay=document.createElement("div");overlay.className="sidebar-overlay";overlay.id="sidebarOverlay";
const side=document.createElement("aside");side.className="admin-sidebar";side.id="adminSidebar";side.setAttribute("aria-label","Page navigation");side.setAttribute("aria-hidden","true");
side.innerHTML='<div class="sidebar-head"><div><strong>RAHUL COMPUTER’S</strong><small>Admin Navigation</small></div><button type="button" id="sidebarClose" aria-label="मेन्यू बंद करें">✕</button></div><nav class="sidebar-nav"></nav><div class="sidebar-foot">🔐 सुरक्षित Navigation<br><small>केवल RAHUL COMPUTER’S के लिए</small></div>';
const nav=side.querySelector(".sidebar-nav");
function close(){document.body.classList.remove("sidebar-open");side.setAttribute("aria-hidden","true");toggle.setAttribute("aria-expanded","false")}
function open(){document.body.classList.add("sidebar-open");side.setAttribute("aria-hidden","false");toggle.setAttribute("aria-expanded","true")}
function choose(t){
if(page==="account"){const ss=[...document.querySelectorAll("main.container > section.section")];ss.forEach(x=>x.hidden=true);const w=document.querySelector("main.container > .welcome"),st=document.querySelector("main.container > .stats");if(t==="dashboard"){if(w)w.hidden=false;if(st)st.hidden=false}else{const m={services:0,profile:1,payments:2,applications:3};if(ss[m[t]])ss[m[t]].hidden=false}window.scrollTo({top:0,behavior:"smooth"})}
else if(page==="apply-new-pan"&&window.show)window.show(t==="pan-step-1"?1:0);
else if(page==="login"||page==="photo-pdf"){const e=document.querySelector(t);if(e)e.click()}
else if(page==="resume-maker"){const b=document.getElementById(t==="resume-preview"?"showPreview":"editForm");if(b)b.click()}
else{const e=document.querySelector(t==="main"?"main":t);if(e&&!e.hidden)e.scrollIntoView({behavior:"smooth",block:"start"})}close()}
menus[page].forEach(x=>{const b=document.createElement("button");b.type="button";b.className="sidebar-link";const i=document.createElement("span"),l=document.createElement("span");i.textContent=x[0];l.textContent=x[1];b.append(i,l);b.addEventListener("click",()=>choose(x[2]));nav.append(b)});
const d=document.createElement("div");d.className="sidebar-divider";nav.append(d);
const home=document.createElement("a");home.className="sidebar-link";home.href="index.html";home.innerHTML="<span>🏠</span><span>होम पेज</span>";nav.append(home);
toggle.addEventListener("click",open);side.querySelector("#sidebarClose").addEventListener("click",close);overlay.addEventListener("click",close);document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
host.insertBefore(toggle,host.firstChild);document.body.append(overlay,side);
if(page==="account"){document.querySelectorAll("main.container > section.section").forEach(x=>x.hidden=true);const w=document.querySelector("main.container > .welcome"),st=document.querySelector("main.container > .stats");if(w)w.hidden=false;if(st)st.hidden=false}
})();