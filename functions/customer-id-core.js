function createCustomerIdAllocator({ db, FieldValue, HttpsError }) {
  const counterRef = db.doc("systemCounters/customerId");
  return async function assignIdForUser(user) {
    if (!user || !user.uid || !user.email) {
      throw new HttpsError("failed-precondition", "Customer account email is missing.");
    }
    const profileRef = db.doc("users/" + user.uid);
    const deletedRef = db.doc("deletedCustomers/" + user.uid);
    return db.runTransaction(async transaction => {
      const [profile, deleted, counter] = await Promise.all([
        transaction.get(profileRef), transaction.get(deletedRef), transaction.get(counterRef)
      ]);
      if (deleted.exists) throw new HttpsError("permission-denied", "यह Customer Account हटाया जा चुका है।");
      if (!profile.exists) throw new HttpsError("failed-precondition", "Customer profile is missing.");
      const profileData = profile.data();
      if (profileData.accountStatus === "Blocked") throw new HttpsError("permission-denied", "यह Customer Account Blocked है।");
      const existingId = String(profileData.customerId || "").toUpperCase();
      if (/^RC\d{6,}$/.test(existingId)) {
        const mappingRef = db.doc("customerIdLookup/" + existingId);
        const mapping = await transaction.get(mappingRef);
        if (mapping.exists && mapping.data().uid !== user.uid) {
          throw new HttpsError("data-loss", "Customer ID mapping conflict detected.");
        }
        if (!mapping.exists) transaction.create(mappingRef, { uid:user.uid, createdAt:FieldValue.serverTimestamp() });
        const existingNumber=Number(existingId.slice(2));
        if (Number.isSafeInteger(existingNumber) && (!counter.exists || Number(counter.data().lastNumber||0)<existingNumber)) {
          transaction.set(counterRef,{lastNumber:existingNumber,updatedAt:FieldValue.serverTimestamp()},{merge:true});
        }
        return existingId;
      }
      const last = counter.exists ? Number(counter.data().lastNumber) : 100000;
      let next = Math.max(100000, Number.isSafeInteger(last) ? last : 100000) + 1;
      if (!Number.isSafeInteger(next)) throw new HttpsError("resource-exhausted", "Customer ID sequence exhausted.");
      let customerId, mappingRef, mapping;
      for (let attempt=0; attempt<20; attempt++,next++) {
        if (!Number.isSafeInteger(next)) throw new HttpsError("resource-exhausted", "Customer ID sequence exhausted.");
        customerId = "RC" + String(next).padStart(6, "0");
        mappingRef = db.doc("customerIdLookup/" + customerId);
        mapping = await transaction.get(mappingRef);
        if (!mapping.exists) break;
      }
      if (!mapping || mapping.exists) throw new HttpsError("aborted", "Customer ID collision; retry.");
      transaction.create(mappingRef, { uid:user.uid, createdAt:FieldValue.serverTimestamp() });
      transaction.set(counterRef, { lastNumber:next, updatedAt:FieldValue.serverTimestamp() }, { merge:true });
      transaction.set(profileRef, {
        customerId, email:user.email,
        ...(user.displayName ? { name:user.displayName } : {}),
        accountStatus:profileData.accountStatus || "Active",
        customerIdCreatedAt:FieldValue.serverTimestamp(),
        updatedAt:FieldValue.serverTimestamp()
      }, { merge:true });
      return customerId;
    });
  };
}
module.exports = { createCustomerIdAllocator };
