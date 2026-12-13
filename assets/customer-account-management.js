import {
 collection,getDocs,doc,setDoc,updateDoc,deleteDoc,serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

export async function initCustomerManagement(db,auth,adminUid){
 const $=id=>document.getElementById(id);
 if(!auth.currentUser||auth.currentUser.uid!==adminUid)return;

 const body=$("customerAccountRows");
 const message=$("customerAccountMessage");
 const search=$("customerAccountSearch");
 const modal=$("customerEditModal");
 const form=$("customerEditForm");
 let customers=[];
 let editingId="";

 function say(text){message.textContent=text;}
 function addCell(row,value){
  const cell=document.createElement("td");
  cell.textContent=String(value??"—");
  row.appendChild(cell);
  return cell;
 }
 function render(){
  const term=search.value.trim().toLowerCase();
  const rows=customers.filter(c=>
   [c.customerId,c.name,c.mobile,c.email,c.accountStatus]
    .some(v=>String(v||"").toLowerCase().includes(term))
  );
  body.replaceChildren();
  if(!rows.length){
   const tr=document.createElement("tr"),td=document.createElement("td");
   td.colSpan=6;td.textContent="कोई ग्राहक रिकॉर्ड नहीं मिला।";
   tr.appendChild(td);body.appendChild(tr);return;
  }
  rows.forEach(c=>{
   const tr=document.createElement("tr");
   addCell(tr,c.customerId);
   addCell(tr,c.name||"—");
   addCell(tr,c.mobile||"—");
   addCell(tr,c.email||"—");
   const status=addCell(tr,c.accountStatus||"Active");
   status.style.fontWeight="700";
   status.style.color=(c.accountStatus||"Active")==="Blocked"?"#b91c1c":"#15803d";
   const actions=addCell(tr,"");
   const remove=document.createElement("button");
   remove.type="button";remove.className="small-btn reject-btn";remove.textContent="Delete";
   remove.style.marginLeft="6px";remove.addEventListener("click",()=>removeCustomer(c));
   actions.appendChild(remove);
   const edit=document.createElement("button");
   edit.type="button";edit.className="small-btn neutral-btn";edit.textContent="Edit Details";
   edit.addEventListener("click",()=>openEdit(c));
   actions.appendChild(edit);
   const toggle=document.createElement("button");
   toggle.type="button";
   toggle.className="small-btn "+(c.accountStatus==="Blocked"?"paid-btn":"reject-btn");
   toggle.textContent=c.accountStatus==="Blocked"?"Unblock":"Block";
   toggle.style.marginLeft="6px";
   toggle.addEventListener("click",()=>changeStatus(c));
   actions.appendChild(toggle);
   body.appendChild(tr);
  });
 }
 async function load(){
  body.innerHTML='<tr><td colspan="6">ग्राहक अकाउंट लोड हो रहे हैं...</td></tr>';
  say("ग्राहक प्रोफाइल और पुराने आवेदन रिकॉर्ड जाँचे जा रहे हैं...");
  try{
   const [profileSnap,applicationSnap,deletedSnap]=await Promise.all([
    getDocs(collection(db,"users")),
    getDocs(collection(db,"applications")),
    getDocs(collection(db,"deletedCustomers"))
   ]);
   const deletedIds=new Set(deletedSnap.docs.map(s=>s.id));
   const map=new Map();
   profileSnap.forEach(s=>{
    if(deletedIds.has(s.id))return;
    const data=s.data();
    if(s.id==="profile"&&!data.customerId)return;
    map.set(s.id,{customerId:s.id,...data});
   });

   // Legacy customers are discovered from existing application ownership.
   // Existing application, tracking and payment documents are never changed.
   const legacy=new Map();
   applicationSnap.forEach(s=>{
    const d=s.data(),uid=d.ownerUid;
    if(!uid||map.has(uid)||deletedIds.has(uid))return;
    const current=legacy.get(uid)||{customerId:uid,name:d.customerName||"",mobile:d.mobile||"",email:d.customerEmail||"",accountStatus:"Active"};
    if(!current.name&&d.customerName)current.name=d.customerName;
    if(!current.mobile&&d.mobile)current.mobile=d.mobile;
    if(!current.email&&d.customerEmail)current.email=d.customerEmail;
    legacy.set(uid,current);
   });
   for(const [uid,profile] of legacy){
    await setDoc(doc(db,"users",uid),{
     ...profile,createdAt:serverTimestamp(),updatedAt:serverTimestamp()
    },{merge:true});
    map.set(uid,profile);
   }
   customers=Array.from(map.values()).map(c=>({
    customerId:c.customerId||c.uid||"",
    name:c.name||c.customerName||"",
    mobile:c.mobile||"",
    email:c.email||"",
    accountStatus:c.accountStatus==="Blocked"?"Blocked":"Active"
   })).filter(c=>c.customerId).sort((a,b)=>a.name.localeCompare(b.name,"hi"));
   render();
   say("कुल "+customers.length+" ग्राहक अकाउंट उपलब्ध हैं। पुराने आवेदन वाले ग्राहक भी सूची में जोड़े गए हैं।");
  }catch(error){
   console.error("Customer account management:",error);
   body.innerHTML='<tr><td colspan="6">ग्राहक अकाउंट लोड नहीं हुए: '+String(error.message||error)+'</td></tr>';
   say("त्रुटि: "+(error.message||error));
  }
 }
 function openEdit(customer){
  editingId=customer.customerId;
  $("editCustomerId").value=customer.customerId;
  $("editCustomerName").value=customer.name;
  $("editCustomerMobile").value=customer.mobile;
  $("editCustomerEmail").value=customer.email;
  modal.classList.remove("hide");
 }
 function closeEdit(){
  modal.classList.add("hide");
  form.reset();
  editingId="";
 }
 $("closeCustomerEdit").addEventListener("click",closeEdit);
 modal.addEventListener("click",e=>{if(e.target===modal)closeEdit();});
 form.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!editingId)return;
  const name=$("editCustomerName").value.trim();
  const mobile=$("editCustomerMobile").value.trim();
  const email=$("editCustomerEmail").value.trim();
  if(name.length<2||!/^[6-9][0-9]{9}$/.test(mobile)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
   say("नाम, 10 अंकों का मोबाइल और सही Email दर्ज करें।");return;
  }
  const save=$("saveCustomerEdit");save.disabled=true;save.textContent="सेव हो रहा है...";
  try{
   await updateDoc(doc(db,"users",editingId),{name,mobile,email,updatedAt:serverTimestamp()});
   say("ग्राहक विवरण अपडेट हो गए।");
   closeEdit();await load();
  }catch(error){say("विवरण अपडेट नहीं हुए: "+error.message);}
  finally{save.disabled=false;save.textContent="बदलाव सेव करें";}
 });
 async function removeCustomer(customer){
  const uid=customer.customerId;
  if(!uid)return;
  if(!confirm("क्या आप "+(customer.name||"इस ग्राहक")+" को Customer Account सूची से हटाना चाहते हैं? पुरानी Applications और Payment History सुरक्षित रहेंगी।"))return;
  try{
   await setDoc(doc(db,"deletedCustomers",uid),{customerId:uid,deletedAt:serverTimestamp(),deletedBy:auth.currentUser.uid},{merge:true});
   await deleteDoc(doc(db,"users",uid));
   customers=customers.filter(x=>x.customerId!==uid);
   render();say("ग्राहक सूची से हटा दिया गया। पुराने आवेदन और भुगतान रिकॉर्ड सुरक्षित हैं।");
  }catch(error){say("ग्राहक हटाया नहीं जा सका: "+(error.message||error));}
 }
 async function changeStatus(customer){
  const next=customer.accountStatus==="Blocked"?"Active":"Blocked";
  const action=next==="Blocked"?"Block":"Unblock";
  if(!confirm("क्या आप "+customer.name+" ("+customer.mobile+") का अकाउंट "+action+" करना चाहते हैं?"))return;
  try{
   await updateDoc(doc(db,"users",customer.customerId),{accountStatus:next,updatedAt:serverTimestamp()});
   say("अकाउंट "+action+" कर दिया गया।");
   await load();
  }catch(error){say("अकाउंट स्थिति नहीं बदली: "+error.message);}
 }
 search.addEventListener("input",render);
 $("refreshCustomerAccounts").addEventListener("click",load);
 await load();
}
