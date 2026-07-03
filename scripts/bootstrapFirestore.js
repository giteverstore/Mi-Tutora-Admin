#!/usr/bin/env node
/**
 * Firestore Bootstrap — Mi Tutora Admin
 *
 * Creates missing platform documents on a fresh Firebase project.
 * Never overwrites existing documents. Safe to run multiple times.
 *
 * Collections initialized:
 *   - marketplace_pricing  (all pricing keys defined in the schema)
 *   - global_config        (single document: "app")
 *
 * Usage
 * ─────
 * Option A — service account JSON (recommended):
 *   FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccount.json node scripts/bootstrapFirestore.js
 *
 * Option B — Application Default Credentials (after `firebase login`):
 *   node scripts/bootstrapFirestore.js
 *
 * If your .env is populated you can also pass the project ID override:
 *   VITE_FIREBASE_PROJECT_ID=my-project node scripts/bootstrapFirestore.js
 *
 * Download a service account key from:
 *   Firebase Console → Project Settings → Service accounts → Generate new private key
 */

import { cert, initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

// ─── Firebase Admin Initialization ───────────────────────────────────────────

const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID ?? 'tutor-app-1e394';
const SA_PATH = "C:\\Work\\firebase-admin-tools\\tutor-app-1e394-firebase-adminsdk-fbsvc-58504dc91c.json";

if (!getApps().length) {
  if (existsSync(SA_PATH)) {
    const saAbsPath = resolve(SA_PATH);
    if (!existsSync(saAbsPath)) {
      console.error(`Service account file not found: ${saAbsPath}`);
      process.exit(1);
    }
    const serviceAccount = JSON.parse(readFileSync(saAbsPath, 'utf8'));
    initializeApp({ credential: cert(serviceAccount) });
  } else {
    // Application Default Credentials (requires prior `gcloud auth application-default login`
    // or running inside a GCP environment with an attached service account)
    initializeApp({ projectId: PROJECT_ID });
  }
}

const db = getFirestore();

// ─── Idempotent Write Helper ──────────────────────────────────────────────────

async function setIfAbsent(collectionName, docId, data) {
  const ref = db.collection(collectionName).doc(docId);
  const snap = await ref.get();
  if (snap.exists) {
    return 'skipped';
  }
  await ref.set(data);
  return 'created';
}

function logResult(status, collectionName, docId) {
  const prefix = status === 'created' ? '  + created' : '  · exists ';
  console.log(`${prefix}  ${collectionName}/${docId}`);
}

// Adds only the fields from `data` that are absent from an existing document.
// Used to seed new fields on databases bootstrapped before those fields existed.
// Returns the number of fields written (0 if all were already present).
async function addMissingFields(collectionName, docId, data) {
  const ref = db.collection(collectionName).doc(docId);
  const snap = await ref.get();
  if (!snap.exists) return 0;
  const existing = snap.data();
  const missing = Object.fromEntries(
    Object.entries(data).filter(([k]) => !(k in existing)),
  );
  if (Object.keys(missing).length === 0) return 0;
  await ref.update(missing);
  return Object.keys(missing).length;
}

// ─── marketplace_pricing Documents ───────────────────────────────────────────
//
// Pricing key format (from schema §3.12):
//   school:        school_{classLevel_lowercase}         e.g. school_class_10
//   competitive:   competitive_{exam_lowercase}          e.g. competitive_jee
//   programming:   programming_{tier}                   programming_beginner | _intermediate | _advanced
//   languages:     languages_general                    single document for all language tuition
//   international: international_general
//   fallback:      general
//
// All documents start with enabled: false. An admin must enable each category
// before the mobile app will use its price. Prices are real launch values (INR).

function pricingDoc(displayName, price) {
  return { price, currency: 'INR', displayName, enabled: false };
}

const MARKETPLACE_PRICING = {
  // ── School ───────────────────────────────────────────────────────────────────
  school_lkg:      pricingDoc('LKG School Tuition', 50),
  school_ukg:      pricingDoc('UKG School Tuition', 50),
  school_class_1:  pricingDoc('Class 1 School Tuition', 100),
  school_class_2:  pricingDoc('Class 2 School Tuition', 100),
  school_class_3:  pricingDoc('Class 3 School Tuition', 100),
  school_class_4:  pricingDoc('Class 4 School Tuition', 100),
  school_class_5:  pricingDoc('Class 5 School Tuition', 100),
  school_class_6:  pricingDoc('Class 6 School Tuition', 150),
  school_class_7:  pricingDoc('Class 7 School Tuition', 150),
  school_class_8:  pricingDoc('Class 8 School Tuition', 150),
  school_class_9:  pricingDoc('Class 9 School Tuition', 200),
  school_class_10: pricingDoc('Class 10 School Tuition', 200),
  school_class_11: pricingDoc('Class 11 School Tuition', 250),
  school_class_12: pricingDoc('Class 12 School Tuition', 250),

  // ── Competitive Exams ─────────────────────────────────────────────────────────
  competitive_jee:     pricingDoc('JEE Preparation', 350),
  competitive_neet:    pricingDoc('NEET Preparation', 350),
  competitive_upsc:    pricingDoc('UPSC Preparation', 300),
  competitive_ssc:     pricingDoc('SSC Preparation', 250),
  competitive_cat:     pricingDoc('CAT Preparation', 300),
  competitive_gate:    pricingDoc('GATE Preparation', 300),
  competitive_banking: pricingDoc('Banking Exams Preparation', 250),

  // ── Programming (skill tiers) ──────────────────────────────────────────────────
  // The Android PricingRepository maps each technology string to one of three tiers
  // before the Firestore lookup. Admin configures per-tier pricing once rather than
  // per-technology.
  programming_beginner:     pricingDoc('Programming — Beginner', 150),
  programming_intermediate: pricingDoc('Programming — Intermediate', 250),
  programming_advanced:     pricingDoc('Programming — Advanced', 400),

  // ── Languages ─────────────────────────────────────────────────────────────────
  // Single document covers all language tuition categories (English, Hindi, French, etc.).
  languages_general: pricingDoc('Language Tuition', 200),

  // ── International Curriculum ──────────────────────────────────────────────────
  international_general: pricingDoc('International Curriculum Tuition', 350),

  // ── Fallback ──────────────────────────────────────────────────────────────────
  // Used when no category-specific key matches (schema §3.12)
  general: pricingDoc('General Tuition', 100),
};

// ─── global_config/app Document ──────────────────────────────────────────────
//
// Includes all fields from schema §3.13 plus operational config and feature
// flags added in P2.3. New fields are added via addMissingFields() so existing
// databases are updated without overwriting values already configured by admins.

const GLOBAL_CONFIG_APP = {
  // Platform status (schema §3.13)
  appEnabled:               true,
  maintenanceMode:          false,
  maintenanceTitle:         '',
  maintenanceMessage:       '',
  disabledTitle:            '',
  disabledMessage:          '',
  // Version management
  minSupportedVersionCode:  0,
  recommendedVersionCode:   0,
  latestVersionName:        '',
  // Announcements
  announcementEnabled:      false,
  announcementTitle:        '',
  announcementMessage:      '',
  // Operational config (P2.3)
  demoBookingMinHours:      24,
  demoBookingMaxDays:       7,
  leadUnlockExpiryHours:    24,
  reportResolutionSlaHours: 48,
  maxTutorsPerRequest:      1,
  // Feature flags (P2.3)
  verificationEnabled:      true,
  paymentsEnabled:          true,
  reportsEnabled:           true,
  recommendationsEnabled:   true,
  marketplaceEnabled:       true,
  internationalLeadsEnabled: true,
  referralsEnabled:         true,
};

// ─── Bootstrap Runner ─────────────────────────────────────────────────────────

async function bootstrap() {
  console.log(`\nMi Tutora — Firestore Bootstrap`);
  console.log(`Project: ${PROJECT_ID}`);
  console.log(`Auth:    ${SA_PATH ? `service account (${SA_PATH})` : 'Application Default Credentials'}`);
  console.log('─'.repeat(60));

  let totalCreated = 0;
  let totalSkipped = 0;

  // ── marketplace_pricing ───────────────────────────────────────────────────

  console.log('\nmarketplace_pricing:');
  for (const [key, data] of Object.entries(MARKETPLACE_PRICING)) {
    const result = await setIfAbsent('marketplace_pricing', key, data);
    logResult(result, 'marketplace_pricing', key);
    result === 'created' ? totalCreated++ : totalSkipped++;
  }

  // ── global_config ─────────────────────────────────────────────────────────

  console.log('\nglobal_config:');
  const gcResult = await setIfAbsent('global_config', 'app', GLOBAL_CONFIG_APP);
  logResult(gcResult, 'global_config', 'app');
  gcResult === 'created' ? totalCreated++ : totalSkipped++;

  // If the document already existed, add any fields introduced in later phases
  // without touching values already configured by admins.
  if (gcResult === 'skipped') {
    const added = await addMissingFields('global_config', 'app', GLOBAL_CONFIG_APP);
    if (added > 0) {
      console.log(`  ↳ added ${added} new field(s) to existing global_config/app`);
    }
  }

  // ── Summary ───────────────────────────────────────────────────────────────

  console.log('\n' + '─'.repeat(60));
  console.log(`  Created : ${totalCreated}`);
  console.log(`  Skipped : ${totalSkipped} (already exist — not overwritten)`);
  console.log('─'.repeat(60));
  console.log('  Bootstrap complete.\n');
}

bootstrap().catch((err) => {
  console.error('\nBootstrap failed:', err.message ?? err);
  process.exit(1);
});
