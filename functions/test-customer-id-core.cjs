const assert=require("node:assert/strict");
const {initializeApp,deleteApp}=require("firebase-admin/app");
const {getFirestore,FieldValue,FieldPath}=require("firebase-admin/firestore");
const {createCustomerIdAllocator}=require("./customer-id-core");
class TestHttpsError extends Error { constructor(code,message){super(message);this.code=code;} }
const app=initializeApp({projectId:"demo-rahul-customer-id"},"customer-id-core-test");
const db=getFirestore(app);
const assign=createCustomerIdAllocator({db,FieldValue,FieldPath,HttpsError:TestHttpsError});
const profile=async uid=>db.doc("users/"+uid).set({name:uid,email:uid+"@example.com",accountStatus:"Active"});
const user=uid=>({uid,email:uid+"@example.com",displayName:uid});
const expectCode=(p,code)=>assert.rejects(p,e=>e.code===code);
async function main(){
 try{
  for(const c of ["users","customerIdLookup","systemCounters","deletedCustomers"]) await db.recursiveDelete(db.collection(c));
  await profile("a");await profile("b");
  assert.equal(await assign(user("a")),"RC100001");assert.equal(await assign(user("b")),"RC100002");
  await profile("legacy");await db.doc("customerIdLookup/RC100010").set({uid:"legacy"});
  await db.doc("users/legacy").set({customerId:"RC999999"},{merge:true});
  assert.equal(await assign(user("legacy")),"RC100010");
  await profile("stale");await db.doc("systemCounters/customerId").set({lastNumber:100000});
  assert.equal(await assign(user("stale")),"RC100011");
  const ids=Array.from({length:12},(_,i)=>"parallel-"+i);await Promise.all(ids.map(profile));
  const allocated=await Promise.all(ids.map(uid=>assign(user(uid))));
  assert.equal(new Set(allocated).size,12);
  assert.deepEqual(allocated.map(x=>+x.slice(2)).sort((a,b)=>a-b),Array.from({length:12},(_,i)=>100012+i));
  await db.recursiveDelete(db.collection("customerIdLookup"));
  await db.recursiveDelete(db.collection("systemCounters"));
  await db.doc("systemCounters/customerId").set({lastNumber:999999});await profile("boundary");
  assert.equal(await assign(user("boundary")),"RC1000000");
  await profile("duplicate");await db.doc("customerIdLookup/RC1000001").set({uid:"duplicate"});await db.doc("customerIdLookup/RC1000002").set({uid:"duplicate"});
  await expectCode(assign(user("duplicate")),"data-loss");
  await db.doc("customerIdLookup/ZZZ-BAD").set({uid:"unrelated"});await profile("corrupt");
  await expectCode(assign(user("corrupt")),"data-loss");
  await profile("deleted");await db.doc("deletedCustomers/deleted").set({uid:"deleted"});
  await expectCode(assign(user("deleted")),"permission-denied");
  await expectCode(assign({uid:"no-email"}),"failed-precondition");
  await expectCode(assign(user("missing")),"failed-precondition");
  console.log("PASS: sequential IDs and authoritative existing mapping");
  console.log("PASS: stale counter recovery and 12 concurrent unique allocations");
  console.log("PASS: RC999999 to RC1000000 boundary");
  console.log("PASS: duplicate/corrupt mappings fail closed");
  console.log("PASS: deleted, missing-email and missing-profile rejection");
 }finally{await deleteApp(app);}
}
main().catch(e=>{console.error("CUSTOMER ID CORE TEST FAILED:",e);process.exitCode=1;});
