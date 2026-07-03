// Firebase Authentication + Firestore admin profile resolution.
//
// Admin identity is based on Firebase custom claims, NOT the users.role field
// (which holds "parent" | "tutor" for regular platform users). An admin user
// must have a custom claim  { adminRole: "SUPER_ADMIN" | "OPERATIONS" | "SUPPORT" | "FINANCE" }
// set via the Firebase Admin SDK before they can access this dashboard.
//
// Set a claim (server-side, one-time):
//   admin.auth().setCustomUserClaims(uid, { adminRole: 'SUPER_ADMIN' });
//
// AuthContext is the only module that imports this file. All UI components
// access auth state exclusively through useAuth() — no direct service imports.
//
// API surface mirrors Firebase Auth's shape so this remains the only file
// that changes if the auth backend is ever replaced.

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

// The four admin roles recognized by this dashboard.
// Extend this set as new admin roles are introduced.
const ADMIN_ROLES = new Set(['SUPER_ADMIN', 'OPERATIONS', 'SUPPORT', 'FINANCE']);

function makeAuthError(code, message) {
  return { code, message };
}

// Resolves a Firebase user into a dashboard-ready admin user object.
//
// Steps:
//   1. Reads the ID token to extract the adminRole custom claim.
//   2. Returns null if no recognized admin role is present.
//   3. Reads users/{uid} from Firestore for the display name.
//      Falls back to Firebase Auth displayName, then to the email prefix.
//
// forceRefresh=true is used on sign-in to guarantee the latest claims are
// present (important if a claim was just set). Subsequent loads use the
// cached token (forceRefresh=false) to avoid an extra network round-trip
// on every page load.
async function resolveAdminUser(firebaseUser, forceRefresh = false) {
  let tokenResult;
  try {
    tokenResult = await firebaseUser.getIdTokenResult(forceRefresh);
  } catch {
    // Token refresh failed (offline, revoked). Can't verify — deny access.
    return null;
  }

  const adminRole = tokenResult.claims.adminRole;
  if (!adminRole || !ADMIN_ROLES.has(String(adminRole))) {
    return null;
  }

  // Attempt to read the richer profile from Firestore users/{uid}.
  let name = firebaseUser.displayName ?? '';
  try {
    const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (userSnap.exists() && userSnap.data().name) {
      name = userSnap.data().name;
    }
  } catch {
    // Firestore read failed (offline, security rules). Use Auth displayName.
  }

  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email ?? '',
    name: name || (firebaseUser.email?.split('@')[0] ?? 'Admin'),
    role: String(adminRole),
  };
}

// Map Firebase SDK error codes to the four codes the UI already handles.
// Firebase v10+ collapses wrong-email and wrong-password into a single code
// (auth/invalid-credential) to prevent user enumeration.
function normalizeFirebaseError(err) {
  const code = err?.code ?? '';

  if (code === 'auth/user-disabled') {
    return makeAuthError('auth/account-disabled', 'This account has been disabled.');
  }
  if (code === 'auth/network-request-failed' || code === 'auth/internal-error') {
    return makeAuthError('auth/network-error', 'A network error occurred.');
  }
  if (code === 'auth/too-many-requests') {
    return makeAuthError('auth/too-many-requests', 'Too many failed attempts. Try again later.');
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/invalid-email' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return makeAuthError('auth/invalid-credentials', 'Incorrect email or password.');
  }

  // Unknown Firebase error — pass the original code through so authErrorMessages
  // can show its default fallback copy rather than a raw technical string.
  return makeAuthError(code || 'auth/unknown', err?.message ?? 'An unknown error occurred.');
}

// Mirrors signInWithEmailAndPassword(auth, email, password).
//
// rememberMe maps directly to Firebase persistence:
//   true  → browserLocalPersistence  (survives browser close, same as localStorage)
//   false → browserSessionPersistence (survives refresh, lost on browser close)
//
// Firebase manages the session token entirely — no manual storage writes needed.
export async function signIn(email, password, rememberMe = true) {
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);

  let credential;
  try {
    credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  } catch (err) {
    throw normalizeFirebaseError(err);
  }

  // Force-refresh claims on sign-in to guarantee we have the latest adminRole.
  const adminUser = await resolveAdminUser(credential.user, true);
  if (!adminUser) {
    // Firebase accepted the password but the user has no admin claim.
    await signOut(auth);
    throw makeAuthError('auth/unauthorized', 'This account does not have admin dashboard access.');
  }

  return adminUser;
}

// Mirrors signOut(auth).
export function signOutUser() {
  return signOut(auth);
}

// Mirrors onAuthStateChanged(auth, callback) → returns an unsubscribe function.
//
// The callback receives a resolved admin user object or null. It never receives
// a raw Firebase User object — claim validation and Firestore resolution happen
// inside this wrapper before the callback fires.
//
// If the current Firebase session belongs to a non-admin account (e.g., a tutor
// who somehow reaches this dashboard), the session is cleared and callback(null)
// is called so ProtectedRoute redirects to /login.
export function onAuthStateChanged(callback) {
  return firebaseOnAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      callback(null);
      return;
    }

    // Use cached token on page-load checks (no extra network round-trip).
    const adminUser = await resolveAdminUser(firebaseUser, false);

    if (adminUser) {
      callback(adminUser);
    } else {
      // Has a Firebase session but is not an admin — sign out silently.
      await signOut(auth);
      callback(null);
    }
  });
}
