import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js";
import { getFirestore, collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCkpdMXGe1jIsTglSHGinBvZOOtEFmjoKI",
  authDomain: "rahul-computer-s.firebaseapp.com",
  projectId: "rahul-computer-s",
  storageBucket: "rahul-computer-s.firebasestorage.app",
  messagingSenderId: "969449083821",
  appId: "1:969449083821:web:4696bc1253fa97ea304724"
};

export const APPLICATION_SERVICE_NAMES = [
  "Aadhaar सहायता","PAN Card","Voter ID","Passport","Driving Licence","DigiLocker",
  "Samagra ID","समग्र सदस्य जोड़ना","समग्र सुधार","समग्र परिवार विभाजन","समग्र विवाह अपडेट",
  "समग्र मृत्यु अपडेट","समग्र e-KYC","आय प्रमाण-पत्र","जाति प्रमाण-पत्र","निवास प्रमाण-पत्र",
  "जन्म प्रमाण-पत्र","मृत्यु प्रमाण-पत्र","विवाह पंजीयन","Sambal Yojana","Ration Card",
  "Farmer ID","PM-Kisan","Kisan Credit Card","फसल बीमा","खसरा / B-1","Ayushman Card",
  "ABHA Health ID","e-Shram Card","श्रमिक पंजीयन","पेंशन आवेदन","Scholarship","Gaon Ki Beti",
  "MPESB Form","Job Form","Admit Card / Result","बिजली बिल","Mobile / SIM","EPFO / PF",
  "Udyam Registration","GST सहायता","Online Form","Print / Scan / PDF","RTI / जनसुनवाई"
];

const rows = [
["🪪","Aadhaar सहायता","पहचान","आधार संबंधी अधिकृत सहायता","Manual"],
["🟦","PAN Card","पहचान","नया PAN आवेदन और दस्तावेज़ सहायता","Manual"],
["🗳️","Voter ID","पहचान","नया पंजीयन, सुधार और डाउनलोड सहायता","Manual"],
["🌐","Passport","पहचान","पासपोर्ट आवेदन फॉर्म सहायता","Manual"],
["🚗","Driving Licence","पहचान","लर्नर और ड्राइविंग लाइसेंस सहायता","Manual"],
["📲","DigiLocker","पहचान","डिजिलॉकर अकाउंट और दस्तावेज सहायता","Manual"],
["👨‍👩‍👧","Samagra ID","समग्र","परिवार एवं सदस्य संबंधी सेवाएँ","Manual"],
["➕","समग्र सदस्य जोड़ना","समग्र","परिवार में नया सदस्य जोड़ने की सहायता","Manual"],
["✏️","समग्र सुधार","समग्र","नाम, जन्मतिथि, लिंग, मोबाइल सुधार अनुरोध","Manual"],
["🔄","समग्र परिवार विभाजन","समग्र","परिवार विभाजन एवं स्थानांतरण अनुरोध","Manual"],
["💍","समग्र विवाह अपडेट","समग्र","विवाह एवं परिवार विवरण अपडेट सहायता","Manual"],
["🕊️","समग्र मृत्यु अपडेट","समग्र","मृत्यु संबंधी अपडेट अनुरोध","Manual"],
["🔐","समग्र e-KYC","समग्र","e-KYC सहायता","Manual"],
["📜","आय प्रमाण-पत्र","मध्यप्रदेश","आय प्रमाण-पत्र आवेदन सहायता","Manual"],
["📜","जाति प्रमाण-पत्र","मध्यप्रदेश","जाति प्रमाण-पत्र आवेदन सहायता","Manual"],
["🏠","निवास प्रमाण-पत्र","मध्यप्रदेश","मूल निवासी प्रमाण-पत्र सहायता","Manual"],
["👶","जन्म प्रमाण-पत्र","मध्यप्रदेश","जन्म प्रमाण-पत्र आवेदन/सुधार सहायता","Manual"],
["🕊️","मृत्यु प्रमाण-पत्र","मध्यप्रदेश","मृत्यु प्रमाण-पत्र आवेदन सहायता","Manual"],
["💍","विवाह पंजीयन","मध्यप्रदेश","विवाह पंजीयन आवेदन सहायता","Manual"],
["🛡️","Sambal Yojana","मध्यप्रदेश","संबल पंजीयन और आवेदन सहायता","Manual"],
["🍚","Ration Card","मध्यप्रदेश","नया राशन कार्ड, सदस्य जोड़ना/हटाना","Manual"],
["🌾","Farmer ID","किसान","किसान रजिस्ट्री पंजीयन एवं स्थिति सहायता","Manual"],
["💰","PM-Kisan","किसान","PM किसान आवेदन और e-KYC सहायता","Manual"],
["📋","Kisan Credit Card","किसान","KCC आवेदन संबंधी सहायता","Manual"],
["🌱","फसल बीमा","किसान","फसल बीमा आवेदन सहायता","Manual"],
["📍","खसरा / B-1","किसान","भूमि रिकॉर्ड की प्रति प्राप्त करने में सहायता","Manual"],
["❤️","Ayushman Card","स्वास्थ्य","पात्रता जाँच एवं कार्ड सहायता","Manual"],
["🏥","ABHA Health ID","स्वास्थ्य","ABHA अकाउंट और कार्ड सहायता","Manual"],
["👷","e-Shram Card","श्रम","ई-श्रम पंजीयन और अपडेट","Manual"],
["🧰","श्रमिक पंजीयन","श्रम","श्रमिक पंजीयन सहायता","Manual"],
["👴","पेंशन आवेदन","श्रम","वृद्धावस्था/विधवा/दिव्यांग पेंशन सहायता","Manual"],
["🎓","Scholarship","शिक्षा","छात्रवृत्ति आवेदन सहायता","Manual"],
["📚","Gaon Ki Beti","शिक्षा","गाँव की बेटी योजना आवेदन सहायता","Manual"],
["📝","MPESB Form","शिक्षा","MPESB भर्ती आवेदन सहायता","Manual"],
["💼","Job Form","शिक्षा","नौकरी एवं रोजगार आवेदन सहायता","Manual"],
["🎫","Admit Card / Result","शिक्षा","एडमिट कार्ड और रिजल्ट सहायता","Manual"],
["🏦","Banking / AEPS","बैंकिंग","केवल अधिकृत बैंकिंग सेवा उपलब्ध होने पर","Coming Soon"],
["💸","Money Transfer","बैंकिंग","अधिकृत बैंकिंग सेवा उपलब्ध होने पर","Coming Soon"],
["⚡","बिजली बिल","बैंकिंग","बिल भुगतान सहायता","Manual"],
["📱","Mobile / SIM","अन्य","नया SIM, MNP और SIM सहायता","Manual"],
["🧾","EPFO / PF","अन्य","UAN, PF पासबुक और क्लेम सहायता","Manual"],
["🏢","Udyam Registration","अन्य","उद्यम पंजीयन सहायता","Manual"],
["🧮","GST सहायता","अन्य","GST संबंधी आवेदन सहायता","Manual"],
["📝","Online Form","अन्य","सरकारी एवं निजी ऑनलाइन फॉर्म","Manual"],
["🖨️","Print / Scan / PDF","अन्य","प्रिंट, स्कैन और PDF सेवाएँ","Manual"],
["📨","RTI / जनसुनवाई","अन्य","आवेदन एवं शिकायत दर्ज करने में सहायता","Manual"],
["📄","Photo & PDF Tools","अन्य","JPG to PDF और PDF to JPG कन्वर्जन टूल","Automatic","photo-pdf.html"],
["📝","Resume Maker","शिक्षा","अपना Professional Resume बनाएँ और PDF डाउनलोड करें","Automatic","resume-maker.html"]
];

export const DEFAULT_PUBLIC_SERVICES = rows.map((r, i) => ({
  icon: r[0], name: r[1], category: r[2], description: r[3],
  status: r[4], route: r[5] || "", active: true,
  applyEnabled: APPLICATION_SERVICE_NAMES.includes(r[1]), sortOrder: i + 1
}));

export async function loadActivePublicServices() {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const snap = await getDocs(query(collection(db, "publicServices"), where("active", "==", true)));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
    .filter(item => item.id !== "__welcomePopupSettings")
    .sort((a,b) => (Number(a.sortOrder)||9999)-(Number(b.sortOrder)||9999));
}


export async function loadWelcomePopupSettings() {
  const [{ initializeApp, getApps, getApp }, { getFirestore, doc, getDoc }] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js")
  ]);
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const snap = await getDoc(doc(db, "publicServices", "__welcomePopupSettings"));
  return snap.exists() ? snap.data() : null;
}
