function createCustomerIdAllocator({ db, FieldValue, HttpsError }) {
  const counterRef = db.doc("systemCounters/customerId");
  const mappingsRef = db.collection("customerIdLookup");
  return async function assignIdForUser(user) {
    if (!user || !user.uid || !user.email) throw new HttpsError("failed-precondition", "Customer account email is missing.");
    if ((await db.doc("deletedCustomers/" + user.uid).get()).exists) throw new HttpsError("permission-denied", "यह Customer Account हटाया जा चुका है।");
    const profileRef = db.doc("users/" + user.uid);
    return db.runTransaction(async transaction => {
      const [profile, counter, allMappings] = await Promise.all([
        transaction.get(profileRef), transaction.get(counterRef), transaction.get(mappingsRef)
      ]);
      if (!profile.exists) throw new HttpsError("failed-precondition", "Customer profile is missing.");
      const stored = counter.exists ? Number(counter.data().lastNumber) : 100000;
      const last = Number.isSafeInteger(stored) && stored >= 100000 ? stored : 100000;
      let highest = 100000;
      const ownMappings = [];
      for (const doc of allMappings.docs) {
        const number = customerNumber(doc.id);
        if (!number) throw new HttpsError("data-loss", "Invalid customer ID mapping: " + doc.id);
        highest = Math.max(highest, number);
        if (doc.data().uid === user.uid) ownMappings.push(doc);
      }
      highest = Math.max(highest, last);
      if (ownMappings.length > 1) throw new HttpsError("data-loss", "Multiple customer ID mappings exist for this account.");
      if (ownMappings.length === 1) {
        const id = ownMappings[0].id;
        transaction.set(profileRef, {
          customerId:id, accountStatus:profile.data().accountStatus || "Active",
          email:user.email, ...(user.displayName ? {name:user.displayName}:{}),
          updatedAt:FieldValue.serverTimestamp()
        }, {merge:true});
        return id;
      }
      let next = highest + 1;
      if (!Number.isSafeInteger(next) || next < 100001) throw new HttpsError("resource-exhausted", "Customer ID sequence has reached its safe limit.");
      const id = "RC" + String(next).padStart(6,"0");
      const mappingRef = db.doc("customerIdLookup/" + id);
      const candidate = await transaction.get(mappingRef);
      if (candidate.exists) throw new HttpsError("aborted", "Customer ID allocation collision; retry the request.");
      transaction.set(counterRef,{lastNumber:next,updatedAt:FieldValue.serverTimestamp()},{merge:true});
      transaction.set(profileRef,{
        customerId:id,accountStatus:profile.data().accountStatus || "Active",
        email:user.email,...(user.displayName?{name:user.displayName}:{}),
        customerIdCreatedAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()
      },{merge:true});
      transaction.create(mappingRef,{uid:user.uid,createdAt:FieldValue.serverTimestamp()});
      return id;
    });
  };
}
function customerNumber(value) {
  const match=/^RC(\\d{6,})$/.exec(value || "");
  if(!match)return 0;
  const number=Number(match[1]);
  return Number.isSafeInteger(number)&&number>=100000?number:0;
}
module.exports={createCustomerIdAllocator};
