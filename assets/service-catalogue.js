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
["🪪","PAN Card","मुख्य सेवाएँ","PAN Card से संबंधित सेवाएँ","Manual"],
["🆔","Aadhaar Services","मुख्य सेवाएँ","Aadhaar Services से संबंधित सेवाएँ","Manual"],
["🗳️","Voter ID Services","मुख्य सेवाएँ","Voter ID Services से संबंधित सेवाएँ","Manual"],
["👨‍👩‍👧","Samagra Services","मुख्य सेवाएँ","Samagra Services से संबंधित सेवाएँ","Manual"],
["📜","Income Certificate","मुख्य सेवाएँ","Income Certificate से संबंधित सेवाएँ","Manual"],
["📜","Caste Certificate","मुख्य सेवाएँ","Caste Certificate से संबंधित सेवाएँ","Manual"],
  ["", "Domicile Certificate", "Main Service", "Domicile Certificate Services", "Manual"],
["👶","Birth Certificate","मुख्य सेवाएँ","Birth Certificate से संबंधित सेवाएँ","Manual"],
["💍","Marriage Registration","मुख्य सेवाएँ","Marriage Registration से संबंधित सेवाएँ","Manual"],
["🍚","Ration Card","मुख्य सेवाएँ","Ration Card से संबंधित सेवाएँ","Manual"],
["🌾","Farmer ID","मुख्य सेवाएँ","Farmer ID से संबंधित सेवाएँ","Manual"],
["❤️","Ayushman Card","मुख्य सेवाएँ","Ayushman Card से संबंधित सेवाएँ","Manual"],
["🖨️","Photo & PDF Tools","मुख्य सेवाएँ","Photo और PDF से जुड़े टूल","Automatic","photo-pdf.html"],
["📷","PAN Photo & Signature","मुख्य सेवाएँ","PAN Photo और Signature टूल","Automatic","photo-pdf.html"],
["📝","Resume Maker","मुख्य सेवाएँ","Resume बनाएँ और PDF डाउनलोड करें","Automatic","resume-maker.html"]
];

export const DEFAULT_PUBLIC_SERVICES = rows.map((r, i) => ({
  icon: r[0], name: r[1], category: r[2], description: r[3],
  status: r[4], route: r[5] || "", active: true,
  applyEnabled: false, sortOrder: i + 1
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
