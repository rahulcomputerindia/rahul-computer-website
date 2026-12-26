const crypto = require("node:crypto");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");

initializeApp();
setGlobalOptions({ region:"asia-south1", maxInstances:10 });
const db=getFirestore();
const auth=getAuth();
const ADMIN_UID="Fe7XhLLbCGdJ0d9KtqSkqiCNTQG3";
const WEB_API_KEY="AIzaSyCkpdMXGe1jIsTglSHGinBvZOOtEFmjoKI";
const { createCustomerIdAllocator }=require("./customer-id-core");
const assignIdForUser=createCustomerIdAllocator({db,FieldValue,HttpsError});

function requireAdmin(request){
 if(!request.auth || request.auth.uid!==ADMIN_UID) throw new HttpsError("permission-denied","Admin access required.");
}
async function activeUser(uid){
 const [user,profile,deleted]=await Promise.all([
  auth.getUser(uid),db.doc("users/"+uid).get(),db.doc("deletedCustomers/"+uid).get()
 ]);
 if(user.disabled || !profile.exists || deleted.exists || profile.data().accountStatus==="Blocked"){
  throw new HttpsError("permission-denied","यह Customer Account Blocked या हटाया गया है।");
 }
 return {user,profile:profile.data()};
}
exports.assignCustomerId=onCall({timeoutSeconds:30},async request=>{
 if(!request.auth) throw new HttpsError("unauthenticated","कृपया Login करें।");
 const {user}=await activeUser(request.auth.uid);
 return {customerId:await assignIdForUser(user)};
});
exports.validateCustomerAccess=onCall({timeoutSeconds:30},async request=>{
 if(!request.auth) throw new HttpsError("unauthenticated","कृपया Login करें।");
 if(request.auth.uid===ADMIN_UID) return {allowed:true};
 await activeUser(request.auth.uid);
 return {allowed:true};
});
exports.migrateCustomerIds=onCall({timeoutSeconds:540,memory:"1GiB"},async request=>{
 requireAdmin(request);
 let pageToken,processed=0,assigned=0,skipped=0;
 do{
  const page=await auth.listUsers(500,pageToken);
  for(const user of page.users){
   if(user.uid===ADMIN_UID || !user.email || user.disabled){skipped++;continue;}
   const [profile,deleted]=await Promise.all([
    db.doc("users/"+user.uid).get(),db.doc("deletedCustomers/"+user.uid).get()
   ]);
   if(!profile.exists || deleted.exists || profile.data().accountStatus==="Blocked"){skipped++;continue;}
   const had=Boolean(profile.data().customerId);
   await assignIdForUser(user); processed++; if(!had)assigned++;
  }
  pageToken=page.pageToken;
 }while(pageToken);
 return {processed,assigned,skipped};
});
function hash(v){return crypto.createHash("sha256").update(String(v)).digest("hex");}
async function rateLimit(customerId,ip){
 const now=Date.now(),windowMs=15*60*1000;
 const refs=[db.doc("customerLoginAttempts/id_"+hash(customerId)),db.doc("customerLoginAttempts/ip_"+hash(ip||"unknown"))];
 await db.runTransaction(async tx=>{
  const snaps=await Promise.all(refs.map(r=>tx.get(r)));
  const limits=[10,30],updates=snaps.map((s,i)=>{
   const d=s.exists?s.data():{},active=Number(d.windowStartedAt||0)>now-windowMs;
   return {count:(active?Number(d.count||0):0)+1,windowStartedAt:active?Number(d.windowStartedAt):now};
  });
  if(updates.some((x,i)=>x.count>limits[i])) throw new HttpsError("resource-exhausted","बहुत अधिक Login प्रयास हुए हैं। 15 मिनट बाद प्रयास करें।");
  updates.forEach((x,i)=>tx.set(refs[i],{...x,updatedAt:FieldValue.serverTimestamp()}));
 });
}
exports.customerLogin=onCall({timeoutSeconds:30},async request=>{
 const customerId=String(request.data?.customerId||"").trim().toUpperCase();
 const password=String(request.data?.password||"");
 if(!/^RC\d{6,}$/.test(customerId)||!password||password.length>128) throw new HttpsError("unauthenticated","Customer ID या Password गलत है।");
 await rateLimit(customerId,request.rawRequest?.ip);
 const mapping=await db.doc("customerIdLookup/"+customerId).get();
 if(!mapping.exists || !mapping.data().uid) throw new HttpsError("unauthenticated","Customer ID या Password गलत है।");
 const uid=mapping.data().uid;
 const {user}=await activeUser(uid);
 if(!user.email) throw new HttpsError("unauthenticated","Customer ID या Password गलत है।");
 const emulator=process.env.FIREBASE_AUTH_EMULATOR_HOST;
 const endpoint=emulator
  ? "http://"+emulator+"/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key="+WEB_API_KEY
  : "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key="+WEB_API_KEY;
 let result;
 try{
  const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:user.email,password,returnSecureToken:true})});
  result=await response.json();
  if(!response.ok || result.localId!==uid) throw new Error("Invalid credentials");
 }catch(_){throw new HttpsError("unauthenticated","Customer ID या Password गलत है।");}
 const customToken=await auth.createCustomToken(uid);
 await db.doc("customerLoginAttempts/id_"+hash(customerId)).delete().catch(()=>{});
 return {customToken};
});
