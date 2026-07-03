import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase/config';

const REF = () => doc(db, 'global_config', 'app');

// Section-level defaults. Firestore document remains flat; this structure is the domain model only.
export const SECTION_DEFAULTS = {
  platformStatus: {
    appEnabled: true,
    maintenanceMode: false,
    maintenanceTitle: '',
    maintenanceMessage: '',
    disabledTitle: '',
    disabledMessage: '',
  },
  versionConfig: {
    minSupportedVersionCode: 0,
    recommendedVersionCode: 0,
    latestVersionName: '',
  },
  announcement: {
    announcementEnabled: false,
    announcementTitle: '',
    announcementMessage: '',
  },
  operationalConfig: {
    demoBookingMinHours: 24,
    demoBookingMaxDays: 7,
    leadUnlockExpiryHours: 24,
    reportResolutionSlaHours: 48,
    maxTutorsPerRequest: 1,
  },
  featureFlags: {
    verificationEnabled: true,
    paymentsEnabled: true,
    reportsEnabled: true,
    recommendationsEnabled: true,
    marketplaceEnabled: true,
    internationalLeadsEnabled: true,
    referralsEnabled: true,
  },
};

// Maps flat Firestore data to the nested domain model. Firestore document remains flat.
function fromFirestore(data) {
  return {
    platformStatus: {
      appEnabled: data.appEnabled ?? SECTION_DEFAULTS.platformStatus.appEnabled,
      maintenanceMode: data.maintenanceMode ?? SECTION_DEFAULTS.platformStatus.maintenanceMode,
      maintenanceTitle: data.maintenanceTitle ?? SECTION_DEFAULTS.platformStatus.maintenanceTitle,
      maintenanceMessage: data.maintenanceMessage ?? SECTION_DEFAULTS.platformStatus.maintenanceMessage,
      disabledTitle: data.disabledTitle ?? SECTION_DEFAULTS.platformStatus.disabledTitle,
      disabledMessage: data.disabledMessage ?? SECTION_DEFAULTS.platformStatus.disabledMessage,
    },
    versionConfig: {
      minSupportedVersionCode: data.minSupportedVersionCode ?? SECTION_DEFAULTS.versionConfig.minSupportedVersionCode,
      recommendedVersionCode: data.recommendedVersionCode ?? SECTION_DEFAULTS.versionConfig.recommendedVersionCode,
      latestVersionName: data.latestVersionName ?? SECTION_DEFAULTS.versionConfig.latestVersionName,
    },
    announcement: {
      announcementEnabled: data.announcementEnabled ?? SECTION_DEFAULTS.announcement.announcementEnabled,
      announcementTitle: data.announcementTitle ?? SECTION_DEFAULTS.announcement.announcementTitle,
      announcementMessage: data.announcementMessage ?? SECTION_DEFAULTS.announcement.announcementMessage,
    },
    operationalConfig: {
      demoBookingMinHours: data.demoBookingMinHours ?? SECTION_DEFAULTS.operationalConfig.demoBookingMinHours,
      demoBookingMaxDays: data.demoBookingMaxDays ?? SECTION_DEFAULTS.operationalConfig.demoBookingMaxDays,
      leadUnlockExpiryHours: data.leadUnlockExpiryHours ?? SECTION_DEFAULTS.operationalConfig.leadUnlockExpiryHours,
      reportResolutionSlaHours: data.reportResolutionSlaHours ?? SECTION_DEFAULTS.operationalConfig.reportResolutionSlaHours,
      maxTutorsPerRequest: data.maxTutorsPerRequest ?? SECTION_DEFAULTS.operationalConfig.maxTutorsPerRequest,
    },
    featureFlags: {
      verificationEnabled: data.verificationEnabled ?? SECTION_DEFAULTS.featureFlags.verificationEnabled,
      paymentsEnabled: data.paymentsEnabled ?? SECTION_DEFAULTS.featureFlags.paymentsEnabled,
      reportsEnabled: data.reportsEnabled ?? SECTION_DEFAULTS.featureFlags.reportsEnabled,
      recommendationsEnabled: data.recommendationsEnabled ?? SECTION_DEFAULTS.featureFlags.recommendationsEnabled,
      marketplaceEnabled: data.marketplaceEnabled ?? SECTION_DEFAULTS.featureFlags.marketplaceEnabled,
      internationalLeadsEnabled: data.internationalLeadsEnabled ?? SECTION_DEFAULTS.featureFlags.internationalLeadsEnabled,
      referralsEnabled: data.referralsEnabled ?? SECTION_DEFAULTS.featureFlags.referralsEnabled,
    },
    updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? null,
    updatedBy: data.updatedBy ?? null,
  };
}

export const PlatformConfigRepository = {
  async getConfig() {
    const snap = await getDoc(REF());
    if (!snap.exists()) {
      return fromFirestore({});
    }
    return fromFirestore(snap.data());
  },

  // Accepts flat fields and writes them to the flat Firestore document.
  // The domain model is nested; callers flatten their section before calling this.
  async updateSection(fields) {
    await updateDoc(REF(), {
      ...fields,
      updatedAt: serverTimestamp(),
      updatedBy: auth.currentUser?.uid ?? null,
    });
  },
};
