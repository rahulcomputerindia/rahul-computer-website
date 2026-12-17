(function(){
"use strict";
const page=document.body.dataset.sidebarPage||location.pathname.split("/").pop().replace(".html","");
if(page==="admin"||page==="index")return;
const configs={
index:[["▦","उपलब्ध सेवाएँ","#services"],["ℹ","हमारे बारे में","#about"],["☎","संपर्क करें","footer"]],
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
const hostMap={index:".wrap.nav",account:".header-inner",services:".top",apply:".brand-row",login:"header .wrap","api-test":".wrap.nav","photo-pdf":".wrap.nav","resume-maker":".topin","apply-new-pan":"header .wrap",terms:".wrap.nav",privacy:".wrap.nav"};
const host=header.querySelector(hostMap[page]||".wrap")||header;
host.classList.add("page-sidebar-header");
const toggle=document.createElement("button");
toggle.type="button";toggle.className="sidebar-toggle";toggle.id="pageSidebarToggle";
toggle.setAttribute("aria-label","मेन्यू खोलें");toggle.setAttribute("aria-expanded","false");toggle.textContent="☰";
const overlay=document.createElement("div");overlay.className="sidebar-overlay";overlay.id="pageSidebarOverlay";
const side=document.createElement("aside");side.className="admin-sidebar";side.id="pageAdminSidebar";side.setAttribute("aria-label","पेज नेविगेशन");side.setAttribute("aria-hidden","true");
const head=document.createElement("div");head.className="sidebar-head";
const identity=document.createElement("div");identity.innerHTML="<strong>RAHUL COMPUTER’S</strong><small>Admin Navigation</small>";
const close=document.createElement("button");close.type="button";close.id="pageSidebarClose";close.setAttribute("aria-label","मेन्यू बंद करें");close.textContent="✕";
head.append(identity,close);
const nav=document.createElement("nav");nav.className="sidebar-nav";
function shut(){document.body.classList.remove("sidebar-open");side.setAttribute("aria-hidden","true");toggle.setAttribute("aria-expanded","false")}
function open(){document.body.classList.add("sidebar-open");side.setAttribute("aria-hidden","false");toggle.setAttribute("aria-expanded","true")}
function scrollToTarget(target){const el=document.querySelector(target);if(el&&!el.hidden)el.scrollIntoView({behavior:"smooth",block:"start"})}
function activate(item){
const target=item[2];
if(page==="account"){
 const sections=[...document.querySelectorAll("main.container > section.section")];
 sections.forEach(s=>s.hidden=true);
 const welcome=document.querySelector("main.container > .welcome"),stats=document.querySelector("main.container > .stats");
 if(target==="dashboard"){if(welcome)welcome.hidden=false;if(stats)stats.hidden=false}
 else{const map={services:0,profile:1,payments:2,applications:3};if(sections[map[target]])sections[map[target]].hidden=false}
 window.scrollTo({top:0,behavior:"smooth"});
}else if(page==="apply-new-pan"){
 if(typeof window.show==="function")window.show(target==="pan-step-1"?1:0);
}else if(page==="login"||page==="photo-pdf"){
 const el=document.querySelector(target);if(el)el.click();
}else if(page==="resume-maker"){
 const b=document.getElementById(target==="resume-preview"?"showPreview":"editForm");if(b)b.click();
}else{
 const selector=target==="main"?"main":target;
 const el=document.querySelector(selector);if(el&&!el.hidden)el.scrollIntoView({behavior:"smooth",block:"start"});
}
shut();
}
items.forEach(item=>{
 const b=document.createElement("button");b.type="button";b.className="sidebar-link";
 const icon=document.createElement("span");icon.textContent=item[0];
 const label=document.createElement("span");label.textContent=item[1];
 b.append(icon,label);b.addEventListener("click",()=>activate(item));nav.append(b);
});
const divider=document.createElement("div");divider.className="sidebar-divider";nav.append(divider);
const home=document.createElement("a");home.className="sidebar-link";home.href="index.html";
const homeIcon=document.createElement("span");homeIcon.textContent="🏠";
const homeText=document.createElement("span");homeText.textContent="होम पेज";
home.append(homeIcon,homeText);nav.append(home);
const foot=document.createElement("div");foot.className="sidebar-foot";foot.innerHTML="🔐 सुरक्षित Admin Panel<br><small>केवल अधिकृत उपयोग के लिए</small>";
side.append(head,nav,foot);
toggle.addEventListener("click",open);close.addEventListener("click",shut);overlay.addEventListener("click",shut);
document.addEventListener("keydown",e=>{if(e.key==="Escape")shut()});
host.insertBefore(toggle,host.firstChild);document.body.append(overlay,side);
if(page==="account"){
 const sections=[...document.querySelectorAll("main.container > section.section")];sections.forEach(s=>s.hidden=true);
 const welcome=document.querySelector("main.container > .welcome"),stats=document.querySelector("main.container > .stats");
 if(welcome)welcome.hidden=false;if(stats)stats.hidden=false;
}
})();