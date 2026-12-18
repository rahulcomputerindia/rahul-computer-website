(()=>{
 if(window.top!==window.self)return;
 const path=location.pathname;
 if(path.endsWith("/admin.html")||path.endsWith("/admin")||path.endsWith("/index.html")||path==="/")return;
 const route=path+location.search+location.hash;
 location.replace("/index.html?spa-route="+encodeURIComponent(route));
})();
