(()=> {
const frame=document.getElementById("portalFrame");
const sidebar=document.getElementById("portalSidebar");
const overlay=document.getElementById("portalOverlay");
const toggle=document.getElementById("portalMenuToggle");
const closeButton=document.getElementById("portalMenuClose");
const routes=new Set(["index.html","services.html","apply.html","apply-new-pan.html","account.html","login.html","privacy.html","terms.html"]);
const closeMenu=()=>{document.body.classList.remove("portal-menu-open");toggle.setAttribute("aria-expanded","false");sidebar.setAttribute("aria-hidden","true");};
const openMenu=()=>{document.body.classList.add("portal-menu-open");toggle.setAttribute("aria-expanded","true");sidebar.setAttribute("aria-hidden","false");};
toggle.addEventListener("click",()=>document.body.classList.contains("portal-menu-open")?closeMenu():openMenu());
closeButton.addEventListener("click",closeMenu);
overlay.addEventListener("click",closeMenu);
function setActive(route){
 document.querySelectorAll("[data-route]").forEach(link=>link.classList.toggle("active",link.dataset.route===route));
}
function loadRoute(route,query="",push=true){
 if(!routes.has(route))return;
 const url=route+(query||"");
 frame.src=url;
 setActive(route);
 closeMenu();
 if(push)history.pushState({portal:true,route,query}, "", "portal.html?view="+encodeURIComponent(route+query));
}
document.querySelectorAll("[data-route]").forEach(link=>link.addEventListener("click",event=>{
 event.preventDefault();
 const route=link.dataset.route;
 loadRoute(route,"",true);
}));
document.querySelectorAll("[data-standalone]").forEach(link=>link.addEventListener("click",()=>closeMenu()));
frame.addEventListener("load",()=>{
 try{
  const doc=frame.contentDocument;
  if(!doc)return;
  if(!doc.getElementById("portal-embed-style")){
   const style=doc.createElement("style");
   style.id="portal-embed-style";
   style.textContent="html,body{min-height:100%;overflow-x:hidden}body>header,body>footer,.services-sidebar,.services-sidebar-overlay,.sidebar-overlay,#adminSidebar{display:none!important}body{padding-top:0!important}";
   doc.head.appendChild(style);
  }
  if(!doc.documentElement.dataset.portalLinksBound){
   doc.documentElement.dataset.portalLinksBound="1";
   doc.addEventListener("click",event=>{
    const link=event.target.closest("a[href]");
    if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target==="_blank")return;
    let target;
    try{target=new URL(link.href,doc.baseURI)}catch(e){return}
    if(target.origin!==location.origin)return;
    const route=target.pathname.split("/").filter(Boolean).pop()||"index.html";
    if(!routes.has(route))return;
    event.preventDefault();
    loadRoute(route,target.search,false);
   });
  }
 }catch(error){console.warn("Portal page integration:",error);}
});
window.addEventListener("popstate",()=>{
 const params=new URLSearchParams(location.search);
 const view=params.get("view")||"index.html";
 const match=view.match(/^([a-z0-9-]+\.html)(\?.*)?$/i);
 if(match&&routes.has(match[1])){frame.src=match[1]+(match[2]||"");setActive(match[1]);}
 else{frame.src="index.html";setActive("index.html");}
 closeMenu();
});
const initial=new URLSearchParams(location.search).get("view");
if(initial){
 const match=initial.match(/^([a-z0-9-]+\.html)(\?.*)?$/i);
 if(match&&routes.has(match[1])){frame.src=match[1]+(match[2]||"");setActive(match[1]);}
}
})();