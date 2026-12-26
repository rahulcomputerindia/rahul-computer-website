import { httpsCallable } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-functions.js";
import { collection,getDocs,doc,setDoc,updateDoc,deleteDoc,serverTimestamp } from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";
let initialized=false;
export async function initCustomerManagement(db,auth,adminUid,functions){
 const $=id=>document.getElementById(id);
 if(initialized||!auth.currentUser||auth.currentUser.uid!==adminUid)return;
 initialized=true;
 const body=$("customerAccountRows"),message=$("customerAccountMessage"),modal=$("customerEditModal"),form=$("customerEditForm");
 let customers=[],editingUid="";
 const say=t=>{message.textContent=t;};
 function cell(row,value){const td=document.createElement("td");td.textContent=String(value??"—");row.appendChild(td);return td;}
 function render(){
  body.replaceChildren();
  if(!customers.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=6;td.textContent="अभी कोई Customer Profile उपलब्ध नहीं है।";tr.appendChild(td);body.appendChild(tr);return;}
  customers.forEach(c=>{
   const tr=document.createElement("tr");cell(tr,c.customerId);cell(tr,c.name);cell(tr,c.mobile||"—");cell(tr,c.email||"—");
   const status=cell(tr,c.accountStatus);status.style.fontWeight="700";status.style.color=c.accountStatus==="Blocked"?"#b91c1c":"#15803d";
   const actions=cell(tr,"");
   const edit=document.createElement("button");edit.type="button";edit.className="small-btn neutral-btn";edit.textContent="Edit Details";edit.onclick=()=>openEdit(c);actions.appendChild(edit);
   const toggle=document.createElement("button");toggle.type="button";toggle.className="small-btn "+(c.accountStatus==="Blocked"?"paid-btn":"reject-btn");toggle.style.marginLeft="6px";toggle.textContent=c.accountStatus==="Blocked"?"Unblock":"Block";toggle.onclick=()=>changeStatus(c);actions.appendChild(toggle);
   const remove=document.createElement("button");remove.type="button";remove.className="small-btn reject-btn";remove.style.marginLeft="6px";remove.textContent="Delete";remove.onclick=()=>removeCustomer(c);actions.appendChild(remove);
   body.appendChild(tr);
  });
 }
 async function load(){
  body.innerHTML='<tr><td colspan="6">ग्राहक अकाउंट लोड हो रहे हैं...</td></tr>';say("Customer Profiles लोड हो रहे हैं...");
  try{
   const [profiles,deleted]=await Promise.all([getDocs(collection(db,"users")),getDocs(collection(db,"deletedCustomers"))]);
   const deletedUids=new Set(deleted.docs.map(d=>d.id));
   customers=profiles.docs.filter(d=>!deletedUids.has(d.id)&&d.id!=="profile"&&d.id!==adminUid).map(d=>{
    const x=d.data();return {uid:d.id,customerId:x.customerId||"आवंटित नहीं",name:x.name||x.customerName||"नाम उपलब्ध नहीं",mobile:x.mobile||"",email:x.email||"",accountStatus:x.accountStatus==="Blocked"?"Blocked":"Active"};
   }).sort((a,b)=>a.name.localeCompare(b.name,"hi"));
   render();say("कुल "+customers.length+" ग्राहक।");
  }catch(e){console.error(e);body.innerHTML='<tr><td colspan="6">ग्राहक लोड नहीं हुए: '+e.message+'</td></tr>';say("त्रुटि: "+e.message);}
 }
 function openEdit(c){editingUid=c.uid;$("editCustomerId").value=c.customerId;$("editCustomerName").value=c.name==="नाम उपलब्ध नहीं"?"":c.name;$("editCustomerMobile").value=c.mobile;$("editCustomerEmail").value=c.email;modal.classList.remove("hide");}
 function closeEdit(){modal.classList.add("hide");form.reset();editingUid="";}
 $("closeCustomerEdit").addEventListener("click",closeEdit);modal.addEventListener("click",e=>{if(e.target===modal)closeEdit();});
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(!editingUid)return;
  const name=$("editCustomerName").value.trim(),mobile=$("editCustomerMobile").value.trim(),email=$("editCustomerEmail").value.trim();
  if(name.length<2||!/^[6-9][0-9]{9}$/.test(mobile)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){say("सही नाम, मोबाइल और Email दर्ज करें।");return;}
  const btn=$("saveCustomerEdit");btn.disabled=true;
  try{await updateDoc(doc(db,"users",editingUid),{name,mobile,email,updatedAt:serverTimestamp()});closeEdit();say("ग्राहक विवरण अपडेट हो गए।");await load();}
  catch(e){say("अपडेट नहीं हुआ: "+e.message);}finally{btn.disabled=false;}
 });
 async function changeStatus(c){
  const next=c.accountStatus==="Blocked"?"Active":"Blocked";
  if(!confirm("क्या "+c.name+" का अकाउंट "+(next==="Blocked"?"Block":"Unblock")+" करना चाहते हैं?"))return;
  try{await updateDoc(doc(db,"users",c.uid),{accountStatus:next,updatedAt:serverTimestamp()});say("अकाउंट स्थिति अपडेट हो गई।");await load();}
  catch(e){say("स्थिति अपडेट नहीं हुई: "+e.message);}
 }
 async function removeCustomer(c){
  if(!/^RC[0-9]{6,}$/.test(c.customerId)){
   say("पहले इस ग्राहक को Customer ID आवंटित करें। उसके बाद ही अकाउंट हटाया जा सकता है।");
   return;
  }
  if(!confirm("क्या "+c.name+" का Customer Account हटाना चाहते हैं? पुराने आवेदन और भुगतान रिकॉर्ड सुरक्षित रहेंगे।"))return;
  try{
   await setDoc(doc(db,"deletedCustomers",c.uid),{customerId:c.customerId,deletedAt:serverTimestamp(),deletedBy:auth.currentUser.uid});
   await deleteDoc(doc(db,"users",c.uid));customers=customers.filter(x=>x.uid!==c.uid);render();say("Customer Profile हट गया।");
  }catch(e){say("ग्राहक हटाया नहीं जा सका: "+e.message);}
 }
 $("refreshCustomerAccounts").addEventListener("click",load);
 $("migrateCustomerIds").addEventListener("click",async()=>{
  const btn=$("migrateCustomerIds");if(!confirm("सभी मौजूदा ग्राहकों को RC Customer ID दें? पुराने UID और आवेदन रिकॉर्ड नहीं बदलेंगे।"))return;
  btn.disabled=true;btn.textContent="ID आवंटित हो रही हैं...";
  try{const result=await httpsCallable(functions,"migrateCustomerIds")({});const d=result.data||{};say("Migration पूरी। जाँचे: "+d.processed+" · नई ID: "+d.assigned+" · छोड़े: "+d.skipped);await load();}
  catch(e){say("Migration विफल: "+e.message);}finally{btn.disabled=false;btn.textContent="पुराने ग्राहकों को RC ID दें";}
 });
 await load();
}
