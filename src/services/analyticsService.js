// Mock data only — no Firebase connection yet. Unlike the entity-management
// modules (Tutors, Pricing, Verification, Reports, Families), this module
// follows the dashboard framework's precedent (see dashboardService.js):
// self-contained, platform-scale illustrative numbers rather than literal
// cross-references to the ~14-record per-entity demo datasets.
//
// Every range shares the same underlying "shape" (trends, proportions,
// funnel drop-off ratios) and is scaled by a per-range factor so the global
// filter visibly changes magnitude without inventing a separate, unrelated
// dataset per range.

import dayjs from '../utils/dayjs';

export const ANALYTICS_RANGES = [
  { value: 'today', label: 'Today' },
  { value: 'last7', label: 'Last 7 Days' },
  { value: 'last30', label: 'Last 30 Days' },
  { value: 'thisMonth', label: 'This Month' },
  { value: 'thisYear', label: 'This Year' },
  { value: 'custom', label: 'Custom', disabled: true },
];

const CITIES = ['Mumbai', 'Bengaluru', 'Delhi', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Kochi', 'Chandigarh', 'Surat', 'Lucknow', 'Indore'];

// Volume metrics (counts, currency) scale with the size of the date window.
const VOLUME_SCALE = { today: 0.04, last7: 0.25, last30: 1, thisMonth: 0.92, thisYear: 11.5 };
// Rate metrics (percentages, averages, durations) drift mildly instead of
// scaling linearly with window size — a yearly approval rate isn't 11.5x a
// monthly one.
const RATE_SCALE = { today: 0.92, last7: 0.97, last30: 1, thisMonth: 1.01, thisYear: 1.08 };

function scaleVolume(base, range) {
  return Math.max(0, Math.round(base * VOLUME_SCALE[range]));
}

function scaleRate(base, range, { decimals = 1, max = 100 } = {}) {
  const value = Math.min(max, base * RATE_SCALE[range]);
  return Number(value.toFixed(decimals));
}

function scaleSeries(series, range, keys) {
  return series.map((point) => {
    const scaled = { ...point };
    keys.forEach((key) => {
      scaled[key] = Math.round(point[key] * VOLUME_SCALE[range]);
    });
    return scaled;
  });
}

function pct(numerator, denominator) {
  return denominator === 0 ? 0 : Number(((numerator / denominator) * 100).toFixed(1));
}

function buildDailySeries(days) {
  return Array.from({ length: days }, (_, i) => {
    const date = dayjs().subtract(days - 1 - i, 'day');
    const drift = i * 0.15;
    return {
      day: date.format('MMM D'),
      tutors: Math.round(2 + drift * 0.4 + (i % 4)),
      families: Math.round(3 + drift * 0.5 + (i % 5)),
      students: Math.round(4 + drift * 0.6 + (i % 6)),
    };
  });
}

function buildMonthlySeries(months) {
  return Array.from({ length: months }, (_, i) => {
    const date = dayjs().subtract(months - 1 - i, 'month');
    return {
      month: date.format('MMM YYYY'),
      tutors: Math.round(30 + i * 6 + (i % 3) * 2),
      families: Math.round(42 + i * 7.8 + (i % 4) * 3),
      students: Math.round(55 + i * 9.6 + (i % 5) * 4),
    };
  });
}

function buildTrendSeries(months, startBase, growthPerMonth, wobbleMod) {
  return Array.from({ length: months }, (_, i) => {
    const date = dayjs().subtract(months - 1 - i, 'month');
    return { month: date.format('MMM YYYY'), value: Math.round(startBase + i * growthPerMonth + (i % wobbleMod) * 2) };
  });
}

function buildRevenueTrend(months) {
  return Array.from({ length: months }, (_, i) => {
    const date = dayjs().subtract(months - 1 - i, 'month');
    return { month: date.format('MMM YYYY'), revenue: Math.round(9800 + i * 850 + (i % 3) * 300) };
  });
}

const GROWTH_CARDS_BASE = { newTutors: 42, newFamilies: 58, newStudents: 71, growthRate: 8.4, retention: 86.5 };
const DAILY_REGISTRATIONS_BASE = buildDailySeries(30);
const MONTHLY_REGISTRATIONS_BASE = buildMonthlySeries(12);

// Funnel stages count *posts*, not raw applications — a post can receive
// several applications, which is why the "Applications" KPI card (a raw
// count) can be larger than the "Tutor Applied" funnel stage (posts that
// received at least one application).
const FUNNEL_BASE = [
  { stage: 'Post Created', value: 186 },
  { stage: 'Tutor Applied', value: 162 },
  { stage: 'Tutor Selected', value: 119 },
  { stage: 'Unlock Fee Paid', value: 104 },
  { stage: 'Demo Booked', value: 88 },
  { stage: 'Demo Completed', value: 76 },
  { stage: 'Tutor Hired', value: 61 },
];
const MARKETPLACE_APPLICATIONS_BASE = 412;

const REVENUE_CARDS_BASE = { unlockRevenue: 18650, averageLeadPrice: 145, refundAmount: 2140 };
const REVENUE_BY_CATEGORY_BASE = [
  { name: 'School', value: 7400 },
  { name: 'Competitive', value: 4200 },
  { name: 'Programming', value: 3300 },
  { name: 'Languages', value: 2350 },
  { name: 'International', value: 1400 },
];
const REVENUE_BY_CITY_BASE = CITIES.map((city, i) => ({ city, value: Math.max(300, 3200 - i * 180) }));
const REVENUE_TREND_BASE = buildRevenueTrend(12);

const OPERATIONS_CARDS_BASE = { pendingVerification: 18, averageVerificationTime: 1.8, reports: 9, averageResolutionTime: 2.6, approvalRate: 82.4 };
const VERIFICATION_TREND_BASE = buildTrendSeries(12, 14, 1.1, 4);
const REPORT_TREND_BASE = buildTrendSeries(12, 6, 0.4, 3);

const QUALITY_CARDS_BASE = { averageRating: 4.6, demoSuccessRate: 78.5, cancellationRate: 6.2, repeatFamilies: 124, repeatTutors: 96 };
const RATING_DISTRIBUTION_BASE = [
  { name: '5★', value: 612 },
  { name: '4★', value: 284 },
  { name: '3★', value: 96 },
  { name: '2★', value: 31 },
  { name: '1★', value: 14 },
];
const CATEGORY_PERFORMANCE_BASE = [
  { name: 'School', value: 4.7 },
  { name: 'Competitive', value: 4.6 },
  { name: 'Programming', value: 4.5 },
  { name: 'Languages', value: 4.8 },
  { name: 'International', value: 4.4 },
];

const GEOGRAPHY_BASE = CITIES.map((city, i) => ({
  city,
  tutors: Math.max(4, 38 - i * 2),
  families: Math.max(5, 52 - i * 3),
  students: Math.max(6, 71 - i * 4),
  revenue: Math.max(300, 3200 - i * 180),
}));

export function getAnalyticsSnapshot(range = 'last30') {
  const safeRange = VOLUME_SCALE[range] ? range : 'last30';

  const funnel = FUNNEL_BASE.map((stage) => ({ ...stage, value: scaleVolume(stage.value, safeRange) }));
  const revenueByCategory = REVENUE_BY_CATEGORY_BASE.map((entry) => ({ ...entry, value: scaleVolume(entry.value, safeRange) }));
  const topCategory = [...revenueByCategory].sort((a, b) => b.value - a.value)[0];

  return {
    range: safeRange,
    growth: {
      cards: {
        newTutors: scaleVolume(GROWTH_CARDS_BASE.newTutors, safeRange),
        newFamilies: scaleVolume(GROWTH_CARDS_BASE.newFamilies, safeRange),
        newStudents: scaleVolume(GROWTH_CARDS_BASE.newStudents, safeRange),
        growthRate: scaleRate(GROWTH_CARDS_BASE.growthRate, safeRange),
        retention: scaleRate(GROWTH_CARDS_BASE.retention, safeRange),
      },
      dailyRegistrations: scaleSeries(DAILY_REGISTRATIONS_BASE, safeRange, ['tutors', 'families', 'students']),
      monthlyRegistrations: scaleSeries(MONTHLY_REGISTRATIONS_BASE, safeRange, ['tutors', 'families', 'students']),
    },
    marketplace: {
      cards: {
        tuitionRequests: funnel[0].value,
        applications: scaleVolume(MARKETPLACE_APPLICATIONS_BASE, safeRange),
        tutorSelectionRate: pct(funnel[2].value, funnel[1].value),
        demoBookingRate: pct(funnel[4].value, funnel[3].value),
        hiringRate: pct(funnel[6].value, funnel[5].value),
      },
      funnel,
    },
    revenue: {
      cards: {
        unlockRevenue: scaleVolume(REVENUE_CARDS_BASE.unlockRevenue, safeRange),
        averageLeadPrice: scaleRate(REVENUE_CARDS_BASE.averageLeadPrice, safeRange, { decimals: 0, max: 100000 }),
        topCategory,
        refundAmount: scaleVolume(REVENUE_CARDS_BASE.refundAmount, safeRange),
      },
      revenueTrend: scaleSeries(REVENUE_TREND_BASE, safeRange, ['revenue']),
      revenueByCategory,
      revenueByCity: REVENUE_BY_CITY_BASE.map((entry) => ({ ...entry, value: scaleVolume(entry.value, safeRange) })),
    },
    operations: {
      cards: {
        pendingVerification: scaleVolume(OPERATIONS_CARDS_BASE.pendingVerification, safeRange),
        averageVerificationTime: scaleRate(OPERATIONS_CARDS_BASE.averageVerificationTime, safeRange, { decimals: 1, max: 30 }),
        reports: scaleVolume(OPERATIONS_CARDS_BASE.reports, safeRange),
        averageResolutionTime: scaleRate(OPERATIONS_CARDS_BASE.averageResolutionTime, safeRange, { decimals: 1, max: 30 }),
        approvalRate: scaleRate(OPERATIONS_CARDS_BASE.approvalRate, safeRange),
      },
      verificationTrend: scaleSeries(VERIFICATION_TREND_BASE, safeRange, ['value']),
      reportTrend: scaleSeries(REPORT_TREND_BASE, safeRange, ['value']),
    },
    quality: {
      cards: {
        averageRating: scaleRate(QUALITY_CARDS_BASE.averageRating, safeRange, { decimals: 1, max: 5 }),
        demoSuccessRate: scaleRate(QUALITY_CARDS_BASE.demoSuccessRate, safeRange),
        cancellationRate: scaleRate(QUALITY_CARDS_BASE.cancellationRate, safeRange),
        repeatFamilies: scaleVolume(QUALITY_CARDS_BASE.repeatFamilies, safeRange),
        repeatTutors: scaleVolume(QUALITY_CARDS_BASE.repeatTutors, safeRange),
      },
      ratingDistribution: scaleSeries(RATING_DISTRIBUTION_BASE, safeRange, ['value']),
      categoryPerformance: CATEGORY_PERFORMANCE_BASE.map((entry) => ({
        ...entry,
        value: scaleRate(entry.value, safeRange, { decimals: 1, max: 5 }),
      })),
    },
    geography: GEOGRAPHY_BASE.map((row) => ({
      ...row,
      tutors: scaleVolume(row.tutors, safeRange),
      families: scaleVolume(row.families, safeRange),
      students: scaleVolume(row.students, safeRange),
      revenue: scaleVolume(row.revenue, safeRange),
    })),
  };
}
