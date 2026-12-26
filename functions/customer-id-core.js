function createCustomerIdAllocator({ db, FieldValue, FieldPath, HttpsError }) {
  const counterRef = db.doc("systemCounters/customerId");
  return async function assignIdForUser(user) {
    if (!user || !user.uid || !user.email) throw new HttpsError("failed-precondition", "Customer account email is missing.");
    if ((await db.doc("deletedCustomers/" + user.uid).get()).exists) throw new HttpsError("permission-denied", "यह Customer Account हटाया जा चुका है।");
    const profileRef = db.doc("users/" + user.uid);
    const mappingQuery = db.collection("customerIdLookup").where("uid", "==", user.uid);
    const highestQuery = db.collection("customerIdLookup").orderBy(FieldPath.documentId(), "desc").limit(1);
    return db.runTransaction(async transaction => {
      const [profile, counter, mappings, highest] = await Promise.all([
        transaction.get(profileRef), transaction.get(counterRef),
        transaction.get(mappingQuery), transaction.get(highestQuery)
      ]);
      if (!profile.exists) throw new HttpsError("failed-precondition", "Customer profile is missing.");
      const stored = counter.exists ? Number(counter.data().lastNumber) : 100000;
      const last = Number.isSafeInteger(stored) && stored >= 100000 ? stored : 100000;
      const highestId = highest.empty ? 0 : customerNumber(highest.docs[0].id);
      if (!highest.empty && !highestId) throw new HttpsError("data-loss", "Invalid highest customer ID mapping.");
      const high = Math.max(last, highestId, 100000);
      if (mappings.size > 1) throw new HttpsError("data-loss", "Multiple customer ID mappings exist for this account.");
      if (!mappings.empty) {
        const id = mappings.docs[0].id;
        if (!customerNumber(id)) throw new HttpsError("data-loss", "Invalid customer ID mapping.");
        transaction.set(profileRef, { customerId:id, accountStatus:profile.data().accountStatus || "Active", email:user.email, ...(user.displayName ? {name:user.displayName}:{}), updatedAt:FieldValue.serverTimestamp() }, {merge:true});
        return id;
      }
      let n=high+1, id, ref, snap;
      do {
        if (!Number.isSafeInteger(n) || n < 100001) throw new HttpsError("resource-exhausted", "Customer ID sequence has reached its safe limit.");
        id="RC"+String(n).padStart(6,"0"); ref=db.doc("customerIdLookup/"+id);
        snap=await transaction.get(ref);
        if(snap.exists)n++;
      } while(snap.exists);
      transaction.set(counterRef,{lastNumber:n,updatedAt:FieldValue.serverTimestamp()},{merge:true});
      transaction.set(profileRef,{customerId:id,accountStatus:profile.data().accountStatus || "Active",email:user.email,...(user.displayName?{name:user.displayName}:{}),customerIdCreatedAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()},{merge:true});
      transaction.create(ref,{uid:user.uid,createdAt:FieldValue.serverTimestamp()});
      return id;
    });
  };
}
function customerNumber(value) {
  const match=/^RC(\d{6,})$/.exec(value || "");
  if(!match)return 0;
  const number=Number(match[1]);
  return Number.isSafeInteger(number)&&number>=100000?number:0;
}
module.exports={createCustomerIdAllocator};
