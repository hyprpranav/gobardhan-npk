/**
 * One-time CLI helper to grant Admin custom claim to the initial Admin user.
 * Usage:
 *   1. Download a temporary Service Account JSON from Firebase Console -> Project Settings -> Service Accounts
 *   2. Save it OUTSIDE git (e.g., C:\temp\serviceAccount.json)
 *   3. Run:
 *        set GOOGLE_APPLICATION_CREDENTIALS=C:\temp\serviceAccount.json
 *        node set-admin.js admin@yourdomain.com
 *   4. Delete the temporary service account JSON afterwards.
 */

const admin = require("firebase-admin");

const email = process.argv[2];
if (!email) {
  console.error("Usage: node set-admin.js <admin-user-email>");
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.applicationDefault()
});

(async () => {
  try {
    const user = await admin.auth().getUserByEmail(email);
    await admin.auth().setCustomUserClaims(user.uid, { admin: true });
    console.log(`SUCCESS: Granted admin custom claim to ${email} (UID: ${user.uid}).`);
    console.log("Ask the user to sign out and sign back in so their ID token refreshes.");
    process.exit(0);
  } catch (err) {
    console.error("Failed to set admin claim:", err.message);
    process.exit(1);
  }
})();
