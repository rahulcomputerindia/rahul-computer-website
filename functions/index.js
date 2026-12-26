const crypto = require("node:crypto");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue, FieldPath } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");

initializeApp();
setGlobalOptions({ region: "asia-south1" });

const db = getFirestore();
const ADMIN_UID = "Fe7XhLLbCGdJ0d9KtqSkqiCNTQG3";
const WEB_API_KEY = "AIzaSyCkpdMXGe1jIsTglSHGinBvZOOtEFmjoKI";
const COUNTER_REF = db.doc("systemCounters/customerId");

function cleanCustomerId(value) {
  return String(value || "").trim().toUpperCase();
}

function customerNumber(value) {
  const match = /^RC(\d{6,})$/.exec(value || "");
  if (!match) return 0;
  const number = Number(match[1]);
  return Number.isSafeInteger(number) && number >= 100000 ? number : 0;
}

const { createCustomerIdAllocator } = require("./customer-id-core");
const assignIdForUser = createCustomerIdAllocator({ db, FieldValue, FieldPath, HttpsError });

exports.assignCustomerId = onCall({ timeoutSeconds: 60 }, async request => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Please sign in first.");
  }
  const user = await getAuth().getUser(request.auth.uid);
  if (user.disabled) {
    throw new HttpsError("permission-denied", "यह Customer Account उपलब्ध नहीं है।");
  }
  const [profileSnap, deletedSnap] = await Promise.all([
    db.doc("users/" + user.uid).get(),
    db.doc("deletedCustomers/" + user.uid).get()
  ]);
  if (!profileSnap.exists || deletedSnap.exists || profileSnap.data().accountStatus === "Blocked") {
    throw new HttpsError("permission-denied", "यह Customer Account उपलब्ध नहीं है।");
  }
  return { customerId: await assignIdForUser(user) };
});

exports.validateCustomerAccess = onCall({ timeoutSeconds: 30 }, async request => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "कृपया पहले Login करें।");
  }
  const uid = request.auth.uid;
  if (uid === ADMIN_UID) return { allowed: true };
  const user = await getAuth().getUser(uid);
  const [profileSnap, deletedSnap] = await Promise.all([
    db.doc("users/" + uid).get(),
    db.doc("deletedCustomers/" + uid).get()
  ]);
  if (
    user.disabled ||
    !profileSnap.exists ||
    deletedSnap.exists ||
    profileSnap.data().accountStatus === "Blocked"
  ) {
    throw new HttpsError("permission-denied", "यह Customer Account Blocked या हटाया गया है। कृपया Admin से संपर्क करें।");
  }
  return { allowed: true };
});

exports.migrateCustomerIds = onCall({ timeoutSeconds: 540, memory: "1GiB" }, async request => {
  if (!request.auth || request.auth.uid !== ADMIN_UID) {
    throw new HttpsError("permission-denied", "Admin access required.");
  }

  let pageToken;
  let processed = 0;
  let assigned = 0;
  let skipped = 0;

  do {
    const page = await getAuth().listUsers(500, pageToken);
    for (const user of page.users) {
      if (user.uid === ADMIN_UID || !user.email) {
        skipped++;
        continue;
      }
      const deletedSnap = await db.doc("deletedCustomers/" + user.uid).get();
      if (deletedSnap.exists || user.disabled) {
        skipped++;
        continue;
      }
      const before = await db.doc("users/" + user.uid).get();
      if (!before.exists || before.data().accountStatus === "Blocked") {
        skipped++;
        continue;
      }
      const hadId = Boolean(before.data().customerId);
      await assignIdForUser(user);
      processed++;
      if (!hadId) assigned++;
    }
    pageToken = page.pageToken;
  } while (pageToken);

  return { processed, assigned, skipped };
});

function digest(value) {
  return crypto.createHash("sha256").update(String(value)).digest("hex");
}

async function consumeLoginAttempts(customerId, ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const refs = [
    db.doc("customerLoginAttempts/id_" + digest(customerId)),
    db.doc("customerLoginAttempts/ip_" + digest(ip || "unknown"))
  ];

  await db.runTransaction(async transaction => {
    const snaps = await Promise.all(refs.map(ref => transaction.get(ref)));
    const limits = [10, 30];
    const next = snaps.map((snap, index) => {
      const data = snap.exists ? snap.data() : {};
      const active = Number(data.windowStartedAt || 0) > now - windowMs;
      return {
        count: (active ? Number(data.count || 0) : 0) + 1,
        windowStartedAt: active ? Number(data.windowStartedAt) : now,
        limit: limits[index]
      };
    });
    if (next.some(item => item.count > item.limit)) {
      throw new HttpsError("resource-exhausted", "बहुत अधिक Login प्रयास हुए हैं। 15 मिनट बाद दोबारा कोशिश करें।");
    }
    next.forEach((item, index) => transaction.set(refs[index], {
      count: item.count,
      windowStartedAt: item.windowStartedAt,
      updatedAt: FieldValue.serverTimestamp()
    }));
  });
}

exports.customerLogin = onCall({ timeoutSeconds: 30 }, async request => {
  const customerId = cleanCustomerId(request.data && request.data.customerId);
  const password = String(request.data && request.data.password || "");

  if (!/^RC\d{6,}$/.test(customerId) || !password || password.length > 128) {
    throw new HttpsError("unauthenticated", "Customer ID या Password गलत है।");
  }

  await consumeLoginAttempts(customerId, request.rawRequest && request.rawRequest.ip);

  const mapSnap = await db.doc("customerIdLookup/" + customerId).get();
  if (!mapSnap.exists || !mapSnap.data().uid) {
    throw new HttpsError("unauthenticated", "Customer ID या Password गलत है।");
  }

  const uid = mapSnap.data().uid;
  let user;
  try {
    user = await getAuth().getUser(uid);
  } catch (_) {
    throw new HttpsError("unauthenticated", "Customer ID या Password गलत है.");
  }
  if (!user.email || user.disabled) {
    throw new HttpsError("unauthenticated", "Customer ID या Password गलत है।");
  }

  // Respect Admin blocking and customer deletion before checking the password.
  const [profileSnap, deletedSnap] = await Promise.all([
    db.doc("users/" + uid).get(),
    db.doc("deletedCustomers/" + uid).get()
  ]);
  if (
    deletedSnap.exists ||
    !profileSnap.exists ||
    profileSnap.data().accountStatus === "Blocked"
  ) {
    throw new HttpsError("permission-denied", "यह Customer Account उपलब्ध नहीं है। कृपया Admin से संपर्क करें।");
  }

  let identityResult;
  try {
    const authEmulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
    const identityToolkitUrl = authEmulatorHost
      ? "http://" + authEmulatorHost + "/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + WEB_API_KEY
      : "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + WEB_API_KEY;
    const response = await fetch(
      identityToolkitUrl,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          password,
          returnSecureToken: true
        })
      }
    );
    identityResult = await response.json();
    if (!response.ok || identityResult.localId !== uid) {
      throw new Error("Invalid credentials");
    }
  } catch (_) {
    throw new HttpsError("unauthenticated", "Customer ID या Password गलत है।");
  }

  const token = await getAuth().createCustomToken(uid);
  await db.doc("customerLoginAttempts/id_" + digest(customerId)).delete().catch(() => {});
  return { customToken: token };
});
