const palettes = {
 aadhaar:["#e11d48","#fff1f2","A"], pan:["#2563eb","#eff6ff","P"], voter:["#059669","#ecfdf5","V"], passport:["#4338ca","#eef2ff","P"], driving:["#0d9488","#f0fdfa","DL"], ration:["#d97706","#fffbeb","R"], health:["#e11d48","#fff1f2","✚"], abha:["#0891b2","#ecfeff","♥"], labour:["#ea580c","#fff7ed","ES"], samagra:["#7c3aed","#f5f3ff","S"], farmer:["#16a34a","#f0fdf4","F"], pension:["#0f766e","#f0fdfa","₹"], education:["#7c3aed","#f5f3ff","ED"], certificate:["#ca8a04","#fefce8","✓"], business:["#1d4ed8","#eff6ff","U"], digital:["#0284c7","#f0f9ff","D"], bank:["#0f766e","#f0fdfa","₹"], default:["#2563eb","#eff6ff","RC"]
};
function paletteFor(name=""){
 const n=name.toLowerCase();
 if(/aadhaar|आधार/.test(n))return palettes.aadhaar;
 if(/pan card|पैन/.test(n))return palettes.pan;
 if(/voter|मतदाता/.test(n))return palettes.voter;
 if(/passport|पासपोर्ट/.test(n))return palettes.passport;
 if(/driving|लाइसेंस/.test(n))return palettes.driving;
 if(/ration|राशन/.test(n))return palettes.ration;
 if(/ayushman|आयुष्मान/.test(n))return palettes.health;
 if(/abha|health id/.test(n))return palettes.abha;
 if(/e-shram|श्रम|sambal|संबल/.test(n))return palettes.labour;
 if(/samagra|समग्र/.test(n))return palettes.samagra;
 if(/farmer|kisan|किसान|फसल|खसरा/.test(n))return palettes.farmer;
 if(/pension|पेंशन/.test(n))return palettes.pension;
 if(/scholarship|gaon ki beti|mpesb|job|admit|छात्र|नौकरी/.test(n))return palettes.education;
 if(/प्रमाण|certificate|जन्म|मृत्यु|विवाह|जाति|निवास|आय/.test(n))return palettes.certificate;
 if(/udyam|gst|business/.test(n))return palettes.business;
 if(/digilocker|online form|pdf|print|scan|rti/.test(n))return palettes.digital;
 if(/bank|aeps|money|बिजली/.test(n))return palettes.bank;
 return palettes.default;
}
export function makeServiceIllustration(name="सेवा"){
 const [accent,bg,mark]=paletteFor(name);
 const el=document.createElement("div");
 el.className="service-illustration";
 el.setAttribute("aria-hidden","true");
 el.innerHTML='<svg viewBox="0 0 100 78" role="presentation"><defs><linearGradient id="cardGlow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="'+bg+'"/></linearGradient></defs><rect x="9" y="7" width="82" height="64" rx="10" fill="url(#cardGlow)" stroke="'+accent+'" stroke-width="2.2"/><rect x="9" y="7" width="82" height="13" rx="8" fill="'+accent+'"/><circle cx="24" cy="37" r="9" fill="'+accent+'" opacity=".18"/><circle cx="24" cy="33" r="4" fill="'+accent+'"/><path d="M16 47c1-7 15-7 16 0" fill="'+accent+'"/><rect x="39" y="29" width="39" height="4" rx="2" fill="'+accent+'" opacity=".85"/><rect x="39" y="38" width="30" height="3" rx="1.5" fill="#94a3b8"/><rect x="39" y="46" width="35" height="3" rx="1.5" fill="#cbd5e1"/><circle cx="76" cy="57" r="8" fill="'+accent+'" opacity=".15"/><text x="76" y="60" text-anchor="middle" font-size="'+(mark.length>2?6:9)+'" font-weight="800" fill="'+accent+'">'+mark+'</text><path d="M15 57h27" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/></svg>';
 return el;
}