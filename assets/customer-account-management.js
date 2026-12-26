import {httpsCallable} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-functions.js";
import {
 collection,getDocs,doc,setDoc,updateDoc,deleteDoc,serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

let initialized=false;
export async function initCustomerManagement(db,auth,adminUid,functions){
 const $=id=>document.getElementById(id);
 if(initialized||!auth.currentUser||auth.currentUser.uid!==adminUid)return;
 initialized=true;
 const body=$("customerAccountRows"),message=$("customerAccountMessage");
 const search=null,modal=$("customerEditModal"),form=$("customerEditForm");
 let customers=[],editingId="";
 const say=t=>{message.textContent=t;};
 function cell(row,value){
  const td=document.createElement("td");td.textContent=String(value??"—");row.appendChild(td);return td;
 }
 function render(){
  body.replaceChildren();
  if(!customers.length){
   const tr=document.createElement("tr"),td=document.createElement("td");
   td.colSpan=6;td.textContent="अभी कोई Customer Profile उपलब्ध नहीं है।";tr.appendChild(td);body.appendChild(tr);return;
  }
  customers.forEach(c=>{
   const tr=document.createElement("tr");
   cell(tr,c.customerId);cell(tr,c.name);cell(tr,c.mobile||"—");cell(tr,c.email||"—");
   const status=cell(tr,c.accountStatus);status.style.fontWeight="700";
   status.style.color=c.accountStatus==="Blocked"?"#b91c1c":"#15803d";
   const actions=cell(tr,"");
   const edit=document.createElement("button");edit.type="button";edit.className="small-btn neutral-btn";edit.textContent="Edit Details";edit.addEventListener("click",()=>openEdit(c));actions.appendChild(edit);
   const toggle=document.createElement("button");toggle.type="button";toggle.className="small-btn "+(c.accountStatus==="Blocked"?"paid-btn":"reject-btn");toggle.style.marginLeft="6px";toggle.textContent=c.accountStatus==="Blocked"?"Unblock":"Block";toggle.addEventListener("click",()=>changeStatus(c));actions.appendChild(toggle);
   const remove=document.createElement("button");remove.type="button";remove.className="small-btn reject-btn";remove.style.marginLeft="6px";remove.textContent="Delete";remove.addEventListener("click",()=>removeCustomer(c));actions.appendChild(remove);
   body.appendChild(tr);
  });
 }
 async function load(){
  body.innerHTML='<tr><td colspan="6">ग्राहक अकाउंट लोड हो रहे हैं...</td></tr>';
  say("Firebase के Customer Profiles लोड किए जा रहे हैं...");
  try{
   const [profiles,deleted]=await Promise.all([getDocs(collection(db,"users")),getDocs(collection(db,"deletedCustomers"))]);
   const deletedIds=new Set(deleted.docs.map(d=>d.id));
   customers=profiles.docs.filter(d=>!deletedIds.has(d.id)&&d.id!=="profile")
    .map(d=>{const x=d.data();return {uid:d.id,customerId:x.customerId||"आवंटित नहीं",name:x.name||x.customerName||"नाम उपलब्ध नहीं",mobile:x.mobile||"",email:x.email||"",accountStatus:x.accountStatus==="Blocked"?"Blocked":"Active"};})
    .sort((a,b)=>a.name.localeCompare(b.name,"hi"));
   render();say("कुल "+customers.length+" Customer Profiles उपलब्ध हैं।");
  }catch(error){
   console.error("Customer Management load:",error);
   body.innerHTML='<tr><td colspan="6">ग्राहक लोड नहीं हुए। Firestore Rules जाँचें।</td></tr>';
   say("त्रुटि: "+(error.message||error));
  }
 }
 function openEdit(c){
  editingId=c.uid;
  $("editCustomerId").value=c.customerId;
  $("editCustomerName").value=c.name==="नाम उपलब्ध नहीं"?"":c.name;
  $("editCustomerMobile").value=c.mobile;
  $("editCustomerEmail").value=c.email;
  modal.classList.remove("hide");
 }
 function closeEdit(){modal.classList.add("hide");form.reset();editingId="";}
 $("closeCustomerEdit").addEventListener("click",closeEdit);
 modal.addEventListener("click",e=>{if(e.target===modal)closeEdit();});
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(!editingId)return;
  const name=$("editCustomerName").value.trim(),mobile=$("editCustomerMobile").value.trim(),email=$("editCustomerEmail").value.trim();
  if(name.length<2||!/^[6-9][0-9]{9}$/.test(mobile)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){say("सही नाम, 10 अंकों का मोबाइल और Email दर्ज करें।");return;}
  const btn=$("saveCustomerEdit");btn.disabled=true;
  try{
   await updateDoc(doc(db,"users",editingId),{name,mobile,email,updatedAt:serverTimestamp()});
   closeEdit();say("ग्राहक विवरण अपडेट हो गए।");await load();
  }catch(error){say("विवरण अपडेट नहीं हुए: "+error.message);}
  finally{btn.disabled=false;}
 });
 async function changeStatus(c){
  const next=c.accountStatus==="Blocked"?"Active":"Blocked";
  if(!confirm("क्या "+c.name+" का अकाउंट "+(next==="Blocked"?"Block":"Unblock")+" करना चाहते हैं?"))return;
  try{await updateDoc(doc(db,"users",c.uid),{accountStatus:next,updatedAt:serverTimestamp()});say("अकाउंट स्थिति अपडेट हो गई।");await load();}
  catch(error){say("स्थिति अपडेट नहीं हुई: "+error.message);}
 }
 async function removeCustomer(c){
  if(!confirm("क्या "+c.name+" का Customer Account हटाना चाहते हैं? केवल Profile हटेगा; पुराने Applications, Tracking IDs और Payment History सुरक्षित रहेंगे।"))return;
  try{
   await setDoc(doc(db,"deletedCustomers",c.uid),{customerId:c.customerId,uid:c.uid,deletedAt:serverTimestamp(),deletedBy:auth.currentUser.uid},{merge:true});
   await deleteDoc(doc(db,"users",c.uid));
   customers=customers.filter(x=>x.uid!==c.uid);render();
   say("Customer Profile हट गया। पुराने आवेदन और भुगतान रिकॉर्ड सुरक्षित हैं।");
  }catch(error){say("ग्राहक हटाया नहीं जा सका: "+error.message);}
 }
 $("refreshCustomerAccounts").addEventListener("click",load);
 const migrateButton=$("migrateCustomerIds");
 migrateButton.addEventListener("click",async()=>{
  if(!confirm("सभी मौजूदा ग्राहक अकाउंट को क्रमवार RC Customer ID देना शुरू करें? यह प्रक्रिया पुराने Firebase UID और आवेदन रिकॉर्ड नहीं बदलेगी।"))return;
  migrateButton.disabled=true;migrateButton.textContent="ID आवंटित हो रही हैं...";
  try{
   const migrate=httpsCallable(functions,"migrateCustomerIds");
   const result=await migrate({});
   const data=result.data||{};
   say("Migration पूरी हुई। कुल जाँचे गए: "+data.processed+" · नई ID: "+data.assigned+" · छोड़े गए: "+data.skipped);
   await load();
  }catch(error){
   say("Migration नहीं हुई: "+(error.message||error));
  }finally{
   migrateButton.disabled=false;migrateButton.textContent="पुराने ग्राहकों को RC ID दें";
  }
 });
 await load();
}
