#!/usr/bin/env node
/**
 * One-time SUPER_ADMIN provisioning for Firebase Authentication.
 *
 * Preferred usage (UID is in Firebase Console > Authentication > Users):
 *   npm run set-admin-role -- --uid "FIREBASE_AUTH_UID"
 *
 * You may resolve the UID by email instead:
 *   npm run set-admin-role -- --email "admin@mitutora.in"
 *
 * Authentication uses Application Default Credentials. Download a service
 * account JSON from Firebase Console > Project settings > Service accounts >
 * Generate new private key, store it outside the repository, and point
 * GOOGLE_APPLICATION_CREDENTIALS at it. In PowerShell:
 *
 *   $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\\secure\\service-account.json"
 *   npm run set-admin-role -- --email "admin@mitutora.in"
 *
 * You can also use `gcloud auth application-default login` instead of a JSON
 * key. Never place or commit credentials in this repository. After this script
 * succeeds, sign out of the dashboard and sign back in to receive a fresh ID
 * token containing the new custom claim.
 */

import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const ROLE = 'SUPER_ADMIN';

function readOption(name) {
  const index = process.argv.indexOf(name);
  if (index === -1) return undefined;
  const value = process.argv[index + 1];
  if (!value || value.startsWith('--')) {
    throw new Error(`${name} requires a value.`);
  }
  return value.trim();
}

async function main() {
  const uid = readOption('--uid');
  const email = readOption('--email');

  if ((uid && email) || (!uid && !email)) {
    throw new Error('Provide exactly one user selector: --uid <UID> or --email <EMAIL>.');
  }

  if (!getApps().length) {
    initializeApp({ credential: applicationDefault() });
  }

  const auth = getAuth();
  const user = uid ? await auth.getUser(uid) : await auth.getUserByEmail(email);
  const existingClaims = user.customClaims ?? {};

  await auth.setCustomUserClaims(user.uid, {
    ...existingClaims,
    adminRole: ROLE,
  });

  const updatedUser = await auth.getUser(user.uid);
  console.log(`Updated Firebase Auth user: ${updatedUser.email ?? '(no email)'}`);
  console.log(`UID: ${updatedUser.uid}`);
  console.log('Custom claims:');
  console.log(JSON.stringify(updatedUser.customClaims ?? {}, null, 2));
  console.log('Sign out and sign back in to refresh the Firebase ID token.');
}

main()
  .then(() => {
    process.exitCode = 0;
  })
  .catch((error) => {
    console.error('Failed to set SUPER_ADMIN claim:', error?.message ?? error);
    process.exitCode = 1;
  });
