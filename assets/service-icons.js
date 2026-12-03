const NS="http://www.w3.org/2000/svg";
const palettes=[["#e0f2fe","#075985"],["#fce7f3","#9d174d"],["#dcfce7","#166534"],["#ede9fe","#5b21b6"],["#ffedd5","#9a3412"],["#fef3c7","#92400e"],["#cffafe","#155e75"],["#ffe4e6","#9f1239"]];
function kind(item){
 const n=((item?.name||"")+" "+(item?.category||"")).toLowerCase();
 if(/aadhaar|आधार|pan card|voter|passport|पहचान|digilocker/.test(n))return "id";
 if(/samagra|समग्र|परिवार|सदस्य/.test(n))return "family";
 if(/ayushman|abha|health|स्वास्थ्य|आयुष्मान/.test(n))return "health";
 if(/farmer|kisan|किसान|फसल|खसरा|b-1/.test(n))return "farm";
 if(/श्रम|shram|worker|मजदूर|pension|पेंशन|sambal/.test(n))return "worker";
 if(/certificate|प्रमाण|जन्म|मृत्यु|विवाह|निवास|जाति|आय प्रमाण/.test(n))return "certificate";
 if(/school|scholarship|शिक्षा|job|नौकरी|mpesb|admit|result|gaon ki beti/.test(n))return "education";
 if(/bank|aeps|money|transfer|बिजली|bill|बैंक/.test(n))return "finance";
 if(/mobile|sim|epfo|pf|gst|udyam|rti|form|print|scan|pdf|अन्य/.test(n))return "service";
 return "document";
}
const drawings={
 id:'<rect x="10" y="14" width="44" height="36" rx="5"/><circle cx="23" cy="27" r="6"/><path d="M15 43c1-6 15-6 16 0M36 25h12M36 32h12M36 39h8"/>',
 family:'<circle cx="23" cy="25" r="6"/><circle cx="41" cy="25" r="6"/><path d="M11 46c1-10 23-10 24 0M30 46c1-10 22-10 23 0"/>',
 health:'<rect x="11" y="12" width="42" height="40" rx="6"/><path d="M32 20v24M20 32h24" stroke-width="5"/>',
 farm:'<path d="M32 51V26M32 35C14 35 13 19 13 19s18-2 19 16ZM32 30c0-17 19-17 19-17s-1 18-19 17Z"/><path d="M15 52h34"/>',
 worker:'<circle cx="32" cy="23" r="9"/><path d="M13 51c2-16 36-16 38 0M19 14l13-7 13 7"/>',
 certificate:'<path d="M17 9h23l9 9v37H17zM40 9v10h9M24 29h18M24 36h18M24 43h11"/><path d="m38 48 5 3 5-3"/>',
 education:'<path d="m8 23 24-13 24 13-24 13zM17 29v13c9 8 23 8 30 0V29M56 24v16"/>',
 finance:'<rect x="10" y="15" width="44" height="34" rx="5"/><path d="M10 25h44M18 39h13M42 39h5"/>',
 service:'<rect x="10" y="12" width="44" height="40" rx="6"/><path d="M21 24h22M21 32h22M21 40h13"/>',
 document:'<path d="M17 8h23l9 9v39H17zM40 8v10h9M24 29h18M24 37h18M24 45h12"/>'
};
export function createServiceIcon(item={},className="service-icon"){
 const type=kind(item),idx=["id","family","health","farm","worker","certificate","education","finance","service","document"].indexOf(type);
 const [bg,fg]=palettes[Math.max(0,idx)%palettes.length];
 const box=document.createElement("div");box.className=className+" service-icon-art";box.setAttribute("aria-hidden","true");box.style.setProperty("--icon-bg",bg);box.style.setProperty("--icon-fg",fg);
 const svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 64 64");svg.setAttribute("width","100%");svg.setAttribute("height","100%");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","2.8");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");svg.style.color=fg;svg.innerHTML=drawings[type];
 box.appendChild(svg);return box;
}
