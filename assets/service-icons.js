const iconNames={
 aadhaar:"fingerprint",pan:"badge",voter:"how_to_vote",passport:"travel_explore",driving:"directions_car",
 family:"family_restroom",health:"health_and_safety",farm:"agriculture",worker:"engineering",certificate:"workspace_premium",
 digilocker:"folder_managed",finance:"account_balance_wallet",education:"school",electricity:"bolt",bank:"account_balance",mobile:"smartphone"
};
function kind(item){
 const n=((item?.name||"")+" "+(item?.category||"")).toLowerCase();
 if(/aadhaar|आधार/.test(n))return "aadhaar";
 if(/pan card|\\bpan\\b|पैन/.test(n))return "pan";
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
 const type=kind(item);
 const icon=document.createElement("span");
 icon.className=className+" service-icon-art filled-service-icon material-symbols-rounded";
 icon.textContent=iconNames[type]||"workspace_premium";
 icon.setAttribute("role","img");
 icon.setAttribute("aria-label",(item?.name||"डिजिटल सेवा")+" आइकन");
 return icon;
}
