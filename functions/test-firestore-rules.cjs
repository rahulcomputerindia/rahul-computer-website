const fs = require("node:fs");
const path = require("node:path");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} = require("@firebase/rules-unit-testing");
const {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} = require("firebase/firestore");

const PROJECT_ID = "demo-rahul-customer-id";
const ADMIN_UID = "Fe7XhLLbCGdJ0d9KtqSkqiCNTQG3";
const TRACKING_ID = "ABCDEF0123456789ABCDEF01";

async function main() {
  const rules = fs.readFileSync(path.join(__dirname, "..", "firestore.rules"), "utf8");
  const env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules },
  });

  try {
    await env.clearFirestore();
    await env.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "users/active-user"), {
        name: "Active User", mobile: "9876543210", email: "active@example.com",
        customerId: "RC100001", accountStatus: "Active"
      });
      await setDoc(doc(db, "users/blocked-user"), {
        name: "Blocked User", mobile: "9876543211", email: "blocked@example.com",
        customerId: "RC100002", accountStatus: "Blocked"
      });
      await setDoc(doc(db, "users/deleted-user"), {
        name: "Deleted User", mobile: "9876543212", email: "deleted@example.com",
        customerId: "RC100003", accountStatus: "Active"
      });
      await setDoc(doc(db, "deletedCustomers/deleted-user"), {
        customerId: "RC100003", uid: "deleted-user",
        deletedAt: new Date(), deletedBy: ADMIN_UID
      });
    });

    const active = env.authenticatedContext("active-user", { email: "active@example.com" }).firestore();
    const blocked = env.authenticatedContext("blocked-user", { email: "blocked@example.com" }).firestore();
    const deleted = env.authenticatedContext("deleted-user", { email: "deleted@example.com" }).firestore();
    const fresh = env.authenticatedContext("new-user", { email: "new@example.com" }).firestore();
    const unauth = env.unauthenticatedContext().firestore();

    const appData = {
      customerName: "Active User", mobile: "9876543210", village: "Amiliya",
      service: "Test", details: "Rules test", status: "Pending",
      createdAt: serverTimestamp(), trackingId: TRACKING_ID, ownerUid: "active-user",
      documentDeliveryMethod: "WhatsApp", requiredDocuments: "ID proof",
      documentSubmissionStatus: "ग्राहक द्वारा WhatsApp पर भेजना बाकी"
    };

    await assertSucceeds(setDoc(doc(fresh, "users/new-user"), {
      name: "New User", mobile: "9876543213", email: "new@example.com"
    }));
    await assertSucceeds(getDoc(doc(fresh, "users/new-user")));
    await assertSucceeds(setDoc(doc(fresh, "applications/new-user-test"), {
      ...appData, ownerUid: "new-user"
    }));
    await assertSucceeds(setDoc(doc(active, "applications/active-test"), appData));
    await assertFails(setDoc(doc(blocked, "applications/blocked-test"), {
      ...appData, ownerUid: "blocked-user"
    }));
    await assertFails(setDoc(doc(deleted, "applications/deleted-test"), {
      ...appData, ownerUid: "deleted-user"
    }));
    await assertFails(getDoc(doc(unauth, "customerIdLookup/RC100001")));
    await assertFails(getDoc(doc(active, "customerIdLookup/RC100001")));
    await assertFails(getDoc(doc(blocked, "users/blocked-user")));
    await assertFails(getDoc(doc(deleted, "users/deleted-user")));

    console.log("PASS: new customer profile creation and own-profile read");
    console.log("PASS: new customer without accountStatus can create application");
    console.log("PASS: active customer application creation");
    console.log("PASS: blocked customer denied");
    console.log("PASS: deleted customer denied");
    console.log("PASS: customer ID lookup protected");
    console.log("PASS: blocked/deleted profile reads denied");
  } finally {
    await env.cleanup();
  }
}

main().catch((error) => {
  console.error("RULES TEST FAILED:", error);
  process.exitCode = 1;
});
