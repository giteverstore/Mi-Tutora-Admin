import {
  collection,
  getCountFromServer,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  limit,
} from 'firebase/firestore';
import { db } from '../firebase/config';

const TUTORS = 'tutors';
const PARENTS = 'parents';
const STUDENTS = 'students';
const TUITION_REQUESTS = 'tuition_requests';
const APPLICATIONS = 'applications';
const REPORTS = 'reports';

const ACTIVE_DEMO_STATUSES = [
  'payment_completed',
  'demo_scheduled',
  'contact_unlocked',
  'demo_pending_payment',
  'demo_booked',
];

const OPEN_REPORT_STATUSES = ['SUBMITTED', 'UNDER_REVIEW'];
const RESOLVED_REPORT_STATUSES = ['APPROVED', 'REJECTED', 'DISMISSED'];

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function todayFormatted() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function startOfTodayEpoch() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function sevenDaysAgoEpoch() {
  const d = new Date();
  d.setDate(d.getDate() - 7);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function derivePriority(category) {
  if (!category) return 'low';
  const lower = category.toLowerCase();
  if (lower.includes('safety')) return 'critical';
  if (lower.includes('fake') || lower.includes('duplicate')) return 'high';
  if (lower.includes('unreachable') || lower.includes('attend') || lower.includes('incorrect')) return 'medium';
  return 'low';
}

function minEpoch(items, field) {
  const values = items.map((i) => i[field] ?? 0).filter((v) => v > 0);
  return values.length > 0 ? Math.min(...values) : null;
}

function avgMs(items, startField, endField) {
  const deltas = items
    .map((d) => {
      const start = d.data()[startField] ?? 0;
      const end = d.data()[endField] ?? 0;
      return start > 0 && end > 0 ? end - start : null;
    })
    .filter((v) => v !== null && v > 0);
  if (deltas.length === 0) return null;
  return Math.round(deltas.reduce((a, b) => a + b, 0) / deltas.length);
}

export const DashboardRepository = {
  async getSummary() {
    const todayEpoch = startOfTodayEpoch();
    const sevenDaysEpoch = sevenDaysAgoEpoch();
    const todayDate = todayFormatted();
    const now = Date.now();

    const [
      // ── Top-level metric counts ──────────────────────────────────────────
      totalTutorsSnap,
      verifiedTutorsSnap,
      pendingVerifSnap,
      suspendedTutorsSnap,
      totalFamiliesSnap,
      totalStudentsSnap,
      openRequestsSnap,
      totalApplicationsSnap,
      activeDemosSnap,
      liveTuitionSnap,
      openReportsSnap,
      // ── Today's counts ───────────────────────────────────────────────────
      todayTutorsSnap,
      todayStudentsSnap,
      todayRequestsSnap,
      todayReportsSnap,
      todayDemosSnap,
      todayResolvedReportsSnap,
      todayVerifiedTutorsSnap,
      // ── Operations health widgets (limited getDocs) ──────────────────────
      pendingVerifListSnap,
      openReportsListSnap,
      recentTutorsSnap,
      suspendedTutorsListSnap,
      openRequestsCatSnap,
      // ── SLA samples (limited getDocs, client-side aggregated) ────────────
      activeDemosSampleSnap,
      approvedTutorsSampleSnap,
      resolvedReportsSampleSnap,
      // ── Config ───────────────────────────────────────────────────────────
      appConfigSnap,
    ] = await Promise.all([
      // Metric counts
      getCountFromServer(collection(db, TUTORS)),
      getCountFromServer(query(collection(db, TUTORS), where('verificationStatus', '==', 'APPROVED'))),
      getCountFromServer(query(collection(db, TUTORS), where('verificationStatus', '==', 'PENDING'))),
      getCountFromServer(query(collection(db, TUTORS), where('accountStatus', '==', 'SUSPENDED'))),
      getCountFromServer(collection(db, PARENTS)),
      getCountFromServer(collection(db, STUDENTS)),
      getCountFromServer(query(collection(db, TUITION_REQUESTS), where('status', '==', 'open'))),
      getCountFromServer(collection(db, APPLICATIONS)),
      getCountFromServer(query(collection(db, APPLICATIONS), where('status', 'in', ACTIVE_DEMO_STATUSES))),
      getCountFromServer(query(collection(db, APPLICATIONS), where('status', '==', 'tuition_started'))),
      getCountFromServer(query(collection(db, REPORTS), where('status', 'in', OPEN_REPORT_STATUSES))),
      // Today's counts
      getCountFromServer(query(collection(db, TUTORS), where('profileCompletedAt', '>=', todayEpoch))),
      getCountFromServer(query(collection(db, STUDENTS), where('createdAt', '>=', todayEpoch))),
      getCountFromServer(query(collection(db, TUITION_REQUESTS), where('createdAt', '>=', todayEpoch))),
      getCountFromServer(query(collection(db, REPORTS), where('createdAt', '>=', todayEpoch))),
      getCountFromServer(query(collection(db, APPLICATIONS), where('scheduledDemoDate', '==', todayDate))),
      // Today: resolved reports (resolvedAt set by admin when closing a report)
      getCountFromServer(query(collection(db, REPORTS), where('resolvedAt', '>=', todayEpoch))),
      // Today: tutors verified (verifiedAt set when verificationStatus → APPROVED)
      getCountFromServer(query(collection(db, TUTORS), where('verifiedAt', '>=', todayEpoch))),
      // Operations health widgets
      getDocs(query(collection(db, TUTORS), where('verificationStatus', '==', 'PENDING'), limit(6))),
      getDocs(query(collection(db, REPORTS), where('status', 'in', OPEN_REPORT_STATUSES), limit(6))),
      getDocs(query(collection(db, TUTORS), where('profileCompletedAt', '>=', sevenDaysEpoch), limit(5))),
      getDocs(query(collection(db, TUTORS), where('accountStatus', '==', 'SUSPENDED'), limit(5))),
      getDocs(query(collection(db, TUITION_REQUESTS), where('status', '==', 'open'), limit(100))),
      // SLA samples — single-field queries, no composite indexes needed
      getDocs(query(collection(db, APPLICATIONS), where('status', 'in', ACTIVE_DEMO_STATUSES), limit(10))),
      getDocs(query(collection(db, TUTORS), where('verificationStatus', '==', 'APPROVED'), limit(20))),
      getDocs(query(collection(db, REPORTS), where('status', 'in', RESOLVED_REPORT_STATUSES), limit(20))),
      // App config
      getDoc(doc(db, 'global_config', 'app')),
    ]);

    // ── Pending verification list ──────────────────────────────────────────
    const pendingVerifList = pendingVerifListSnap.docs.map((d) => ({
      id: d.id,
      name: d.data().name ?? '',
      category: capitalize(d.data().category ?? ''),
      profileCompletedAt: d.data().profileCompletedAt ?? 0,
    }));

    // ── Open reports list with priority ───────────────────────────────────
    const openReportsList = openReportsListSnap.docs
      .map((d) => {
        const cat = d.data().category ?? '';
        return {
          id: d.id,
          trackingId: d.data().trackingId ?? d.id,
          category: cat,
          status: d.data().status ?? '',
          priority: derivePriority(cat),
          createdAt: d.data().createdAt ?? 0,
        };
      })
      .sort((a, b) => {
        const order = { critical: 0, high: 1, medium: 2, low: 3 };
        return (order[a.priority] ?? 3) - (order[b.priority] ?? 3);
      });

    // ── Recently registered tutors ─────────────────────────────────────────
    const recentTutors = recentTutorsSnap.docs.map((d) => ({
      id: d.id,
      name: d.data().name ?? '',
      category: capitalize(d.data().category ?? ''),
      city: d.data().city ?? '',
      verificationStatus: d.data().verificationStatus ?? 'NOT_SUBMITTED',
    }));

    // ── Recently suspended tutors ─────────────────────────────────────────
    const suspendedTutorsList = suspendedTutorsListSnap.docs.map((d) => ({
      id: d.id,
      name: d.data().name ?? '',
      category: capitalize(d.data().category ?? ''),
      city: d.data().city ?? '',
    }));

    // ── Category breakdown from open requests ─────────────────────────────
    const categoryCounts = {};
    openRequestsCatSnap.docs.forEach((d) => {
      const cat = capitalize(d.data().category ?? 'Other');
      categoryCounts[cat] = (categoryCounts[cat] ?? 0) + 1;
    });
    const topCategories = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count }));

    // ── SLA computations ─────────────────────────────────────────────────
    // Oldest pending verification (from fetched pendingVerifList sample)
    const oldestPendingVerifAt = minEpoch(pendingVerifList, 'profileCompletedAt');
    const oldestPendingVerifMs = oldestPendingVerifAt ? now - oldestPendingVerifAt : null;

    // Oldest open report (from fetched openReportsList sample)
    const oldestOpenReportAt = minEpoch(openReportsList, 'createdAt');
    const oldestOpenReportMs = oldestOpenReportAt ? now - oldestOpenReportAt : null;

    // Oldest pending demo (from SLA sample)
    const activeDemoCreatedAts = activeDemosSampleSnap.docs
      .map((d) => d.data().createdAt ?? 0)
      .filter((v) => v > 0);
    const oldestDemoAt = activeDemoCreatedAts.length > 0 ? Math.min(...activeDemoCreatedAts) : null;
    const oldestPendingDemoMs = oldestDemoAt ? now - oldestDemoAt : null;

    // Avg verification turnaround: verifiedAt - profileCompletedAt
    const avgVerifTimeMs = avgMs(approvedTutorsSampleSnap.docs, 'profileCompletedAt', 'verifiedAt');

    // Avg report resolution time: resolvedAt - createdAt
    const avgReportResolutionMs = avgMs(resolvedReportsSampleSnap.docs, 'createdAt', 'resolvedAt');

    // ── App config ────────────────────────────────────────────────────────
    const appCfg = appConfigSnap.exists() ? appConfigSnap.data() : {};

    const openReqCount = openRequestsSnap.data().count;
    const totalAppsCount = totalApplicationsSnap.data().count;

    return {
      metrics: {
        totalTutors: totalTutorsSnap.data().count,
        verifiedTutors: verifiedTutorsSnap.data().count,
        pendingVerifications: pendingVerifSnap.data().count,
        suspendedTutors: suspendedTutorsSnap.data().count,
        totalFamilies: totalFamiliesSnap.data().count,
        totalStudents: totalStudentsSnap.data().count,
        openRequests: openReqCount,
        totalApplications: totalAppsCount,
        activeDemos: activeDemosSnap.data().count,
        liveTuition: liveTuitionSnap.data().count,
        openReports: openReportsSnap.data().count,
      },
      today: {
        newTutors: todayTutorsSnap.data().count,
        newStudents: todayStudentsSnap.data().count,
        newRequests: todayRequestsSnap.data().count,
        newReports: todayReportsSnap.data().count,
        scheduledDemos: todayDemosSnap.data().count,
        resolvedReports: todayResolvedReportsSnap.data().count,
        verifiedTutors: todayVerifiedTutorsSnap.data().count,
      },
      operationsHealth: {
        pendingVerifList,
        openReportsList,
        recentTutors,
        suspendedTutorsList,
      },
      sla: {
        oldestPendingVerifMs,
        oldestOpenReportMs,
        oldestPendingDemoMs,
        avgVerifTimeMs,
        avgReportResolutionMs,
      },
      marketplace: {
        openRequests: openReqCount,
        totalApplications: totalAppsCount,
        liveTuition: liveTuitionSnap.data().count,
        activeDemos: activeDemosSnap.data().count,
        avgAppsPerRequest: openReqCount > 0
          ? parseFloat((totalAppsCount / openReqCount).toFixed(1))
          : 0,
        topCategories,
      },
      platformStatus: {
        appEnabled: appCfg.appEnabled ?? true,
        maintenanceMode: appCfg.maintenanceMode ?? false,
        maintenanceTitle: appCfg.maintenanceTitle ?? '',
        maintenanceMessage: appCfg.maintenanceMessage ?? '',
        minSupportedVersionCode: appCfg.minSupportedVersionCode ?? 0,
        recommendedVersionCode: appCfg.recommendedVersionCode ?? 0,
        latestVersionName: appCfg.latestVersionName ?? '—',
        announcementEnabled: appCfg.announcementEnabled ?? false,
        announcementTitle: appCfg.announcementTitle ?? '',
        announcementMessage: appCfg.announcementMessage ?? '',
        updatedAt: appCfg.updatedAt?.toDate?.()?.toISOString() ?? null,
        featureFlags: {
          verificationEnabled: appCfg.verificationEnabled ?? true,
          paymentsEnabled: appCfg.paymentsEnabled ?? true,
          reportsEnabled: appCfg.reportsEnabled ?? true,
          recommendationsEnabled: appCfg.recommendationsEnabled ?? true,
          marketplaceEnabled: appCfg.marketplaceEnabled ?? true,
          internationalLeadsEnabled: appCfg.internationalLeadsEnabled ?? true,
          referralsEnabled: appCfg.referralsEnabled ?? true,
        },
      },
      loadedAt: new Date().toISOString(),
    };
  },
};
