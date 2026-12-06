const SPRITE="photo-service-grid-20261206-fix1";
const tiles={aadhaar:[0,0],pan:[1,0],voter:[2,0],health:[3,0],family:[0,1],farm:[1,1],certificate:[2,1],worker:[3,1],digilocker:[0,2],finance:[1,2],passport:[2,2],driving:[3,2],bank:[0,3],education:[1,3],electricity:[2,3],mobile:[3,3]};
function kind(item){
 const n=((item?.name||"")+" "+(item?.category||"")).toLowerCase();
 if(/aadhaar|आधार/.test(n))return "aadhaar";
 if(/pan card|\bpan\b|पैन/.test(n))return "pan";
 if(/voter|मतदाता|वोटर/.test(n))return "voter";
 if(/passport|पासपोर्ट/.test(n))return "passport";
 if(/driving|licence|license|ड्राइविंग/.test(n))return "driving";
 if(/samagra|समग्र|परिवार|सदस्य/.test(n))return "family";
 if(/ayushman|abha|health|स्वास्थ्य|आयुष्मान/.test(n))return "health";
 if(/farmer|kisan|किसान|फसल|खसरा|b-1/.test(n))return "farm";
 if(/श्रम|shram|worker|मजदूर|pension|पेंशन|sambal/.test(n))return "worker";
 if(/certificate|प्रमाण|जन्म|मृत्यु|विवाह|निवास|जाति|आय प्रमाण/.test(n))return "certificate";
 if(/digilocker|डिजिलॉकर/.test(n))return "digilocker";
 if(/epfo|pf|provident/.test(n))return "finance";
 if(/school|scholarship|शिक्षा|job|नौकरी|mpesb|admit|result|gaon ki beti/.test(n))return "education";
 if(/electric|बिजली|bill|ऊर्जा/.test(n))return "electricity";
 if(/bank|aeps|money|transfer|बैंक|भुगतान|payment/.test(n))return "bank";
 if(/mobile|sim|mnp|मोबाइल|सिम/.test(n))return "mobile";
 return "certificate";
}
export function createServiceIcon(item={},className="service-icon"){
 const type=kind(item),[col,row]=tiles[type]||tiles.certificate;
 const box=document.createElement("div");
 box.className=className+" service-icon-art photo-service-icon";
 box.setAttribute("role","img");
 box.setAttribute("aria-label",(item?.name||"डिजिटल सेवा")+" का चित्र");
 box.style.setProperty("background-image","url('/assets/service-photo-grid.png?v="+SPRITE+"')","important");
 box.style.setProperty("background-size","400% 400%","important");
 box.style.setProperty("background-repeat","no-repeat","important");
 box.style.setProperty("background-position",(col*100/3)+"% "+(row*100/3)+"%","important");
 box.style.setProperty("display","block","important");
 box.style.setProperty("width","104px","important");
 box.style.setProperty("height","82px","important");
 return box;
}
