import dayjs from '../utils/dayjs';
import { AnalyticsRepository } from '../repositories/analyticsRepository';

// tutors.category supports all 5 values; students/tuition_requests only use
// school|programming|languages (schema doc §3.4/§3.5) — filtering student- or
// request-based sections by "competitive"/"international" is expected to
// yield zero results rather than an error.
export const CATEGORY_OPTIONS = [
  { value: 'school', label: 'School' },
  { value: 'programming', label: 'Programming' },
  { value: 'languages', label: 'Languages' },
  { value: 'competitive', label: 'Competitive Exams' },
  { value: 'international', label: 'International Curriculum' },
];
const CATEGORY_LABELS = CATEGORY_OPTIONS.reduce((map, c) => ({ ...map, [c.value]: c.label }), {});

const CLASS_ORDER = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
const BOARD_ORDER = ['CBSE', 'ICSE', 'State Board', 'IB / IGCSE'];
const OPEN_REPORT_STATUSES = ['SUBMITTED', 'UNDER_REVIEW'];

export async function getAnalyticsSnapshot() {
  return AnalyticsRepository.getSnapshot();
}

function toTime(value) {
  if (!value) return null;
  return typeof value === 'number' ? value : new Date(value).getTime();
}

function passesDateFilter(timestamp, startMs, endMs) {
  if (startMs == null && endMs == null) return true;
  if (timestamp == null) return false;
  if (startMs != null && timestamp < startMs) return false;
  if (endMs != null && timestamp > endMs) return false;
  return true;
}

function parseExperienceYears(experience) {
  if (!experience) return 0;
  const match = String(experience).match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

// Applies the page-level Date Range / Category / City filters to the raw
// snapshot. Reports have no category field matching this enum (their
// `category` is a free-text issue reason, e.g. "Safety concern") so they're
// only date-filtered. Students have no `city` field so the city filter only
// narrows tutor- and request-based sections.
function applyFilters(raw, filters) {
  const startMs = filters.startDate ? dayjs(filters.startDate).startOf('day').valueOf() : null;
  const endMs = filters.endDate ? dayjs(filters.endDate).endOf('day').valueOf() : null;
  const category = filters.category && filters.category !== 'all' ? filters.category : null;
  const city = filters.city && filters.city !== 'all' ? filters.city : null;

  const tutors = raw.tutors.filter((t) => {
    if (!passesDateFilter(toTime(t.profileCompletedAt), startMs, endMs)) return false;
    if (category && t.category !== category) return false;
    if (city && t.city !== city) return false;
    return true;
  });

  const students = raw.students.filter((s) => {
    if (!passesDateFilter(toTime(s.createdAt), startMs, endMs)) return false;
    if (category && s.category !== category) return false;
    return true;
  });

  const requests = raw.requests.filter((r) => {
    if (!passesDateFilter(toTime(r.createdAt), startMs, endMs)) return false;
    if (category && r.category !== category) return false;
    if (city && r.city !== city) return false;
    return true;
  });

  const reports = raw.reports.filter((r) => passesDateFilter(toTime(r.createdAt), startMs, endMs));

  return { tutors, students, requests, reports };
}

// Overview always reflects full-platform, all-time totals (not scoped by the
// page filters) — it's the "state of the platform" headline row.
export function computeOverview(raw) {
  return {
    totalTutors: raw.tutors.length,
    totalFamilies: raw.totalFamilies,
    totalStudents: raw.students.length,
    totalRequests: raw.requests.length,
    totalApplications: raw.applications.length,
    activeTuitions: raw.applications.filter((a) => a.status === 'tuition_started').length,
    pendingVerifications: raw.tutors.filter((t) => t.verificationStatus === 'PENDING').length,
    openReports: raw.reports.filter((r) => OPEN_REPORT_STATUSES.includes(r.status)).length,
  };
}

// Growth uses its own fixed Today/This Week/This Month buckets, independent
// of the page-level date range filter. Families are excluded: the `parents`
// collection has no creation-timestamp field in the schema at all, so a
// "New Families" count can't be derived from existing data.
export function computeGrowth(raw) {
  const now = dayjs();
  const todayStart = now.startOf('day').valueOf();
  const weekStart = now.startOf('week').valueOf();
  const monthStart = now.startOf('month').valueOf();

  const countSince = (items, sinceMs, field) =>
    items.filter((item) => {
      const t = toTime(item[field]);
      return t != null && t >= sinceMs;
    }).length;

  const bucket = (sinceMs) => ({
    newTutors: countSince(raw.tutors, sinceMs, 'profileCompletedAt'),
    newStudents: countSince(raw.students, sinceMs, 'createdAt'),
    newRequests: countSince(raw.requests, sinceMs, 'createdAt'),
  });

  return {
    today: bucket(todayStart),
    thisWeek: bucket(weekStart),
    thisMonth: bucket(monthStart),
  };
}

// Real 30-day daily trend (students only — the one collection with a
// reliable createdAt on every doc) rather than a fabricated multi-series
// chart, since tutors/requests would need separate charts to stay honest
// about which fields actually exist per collection.
export function computeStudentTrend(raw, days = 30) {
  const buckets = Array.from({ length: days }, (_, i) => {
    const date = dayjs().subtract(days - 1 - i, 'day');
    return { day: date.format('MMM D'), startMs: date.startOf('day').valueOf(), endMs: date.endOf('day').valueOf(), value: 0 };
  });

  raw.students.forEach((s) => {
    const t = toTime(s.createdAt);
    if (t == null) return;
    const bucket = buckets.find((b) => t >= b.startMs && t <= b.endMs);
    if (bucket) bucket.value += 1;
  });

  return buckets.map(({ day, value }) => ({ day, value }));
}

export function computeCategoryDistribution(raw, filters) {
  const { tutors, requests } = applyFilters(raw, filters);

  const tutorCounts = CATEGORY_OPTIONS.map((c) => ({
    name: c.label,
    value: tutors.filter((t) => t.category === c.value).length,
  }));

  const requestCategoryCounts = {};
  requests.forEach((r) => {
    const key = r.category || 'Unspecified';
    requestCategoryCounts[key] = (requestCategoryCounts[key] ?? 0) + 1;
  });
  const requestCounts = Object.entries(requestCategoryCounts)
    .map(([name, value]) => ({ name: CATEGORY_LABELS[name] ?? name, value }))
    .sort((a, b) => b.value - a.value);

  return { tutorCounts, requestCounts };
}

export function computeClassDistribution(raw, filters) {
  const { students } = applyFilters(raw, filters);
  const counts = {};
  students.forEach((s) => {
    if (!s.classLevel) return;
    counts[s.classLevel] = (counts[s.classLevel] ?? 0) + 1;
  });

  const ordered = CLASS_ORDER.filter((level) => counts[level]).map((level) => ({ name: level, value: counts[level] }));
  const extra = Object.keys(counts)
    .filter((level) => !CLASS_ORDER.includes(level))
    .map((level) => ({ name: level, value: counts[level] }));
  return [...ordered, ...extra];
}

export function computeBoardDistribution(raw, filters) {
  const { students } = applyFilters(raw, filters);
  const counts = {};
  students.forEach((s) => {
    if (!s.board) return;
    counts[s.board] = (counts[s.board] ?? 0) + 1;
  });

  const ordered = BOARD_ORDER.filter((board) => counts[board]).map((board) => ({ name: board, value: counts[board] }));
  const extra = Object.keys(counts)
    .filter((board) => !BOARD_ORDER.includes(board))
    .map((board) => ({ name: board, value: counts[board] }));
  return [...ordered, ...extra];
}

export function computeTutorAnalytics(raw, filters) {
  const { tutors } = applyFilters(raw, filters);

  const rated = tutors.filter((t) => (t.totalRatings ?? 0) > 0);
  const averageRating = rated.length
    ? rated.reduce((sum, t) => sum + (t.averageRating ?? t.rating ?? 0), 0) / rated.length
    : 0;

  const experienceYears = tutors.map((t) => parseExperienceYears(t.experience)).filter((y) => y > 0);
  const averageExperience = experienceYears.length
    ? experienceYears.reduce((sum, y) => sum + y, 0) / experienceYears.length
    : 0;

  return {
    verified: tutors.filter((t) => t.verificationStatus === 'APPROVED').length,
    pending: tutors.filter((t) => t.verificationStatus === 'PENDING').length,
    rejected: tutors.filter((t) => t.verificationStatus === 'REJECTED').length,
    averageRating: Number(averageRating.toFixed(1)),
    averageExperience: Number(averageExperience.toFixed(1)),
  };
}

// tuition_requests.status only has 3 real values (open/demo_pending_payment/
// closed) — there is no distinct "cancelled" status in the current schema,
// so that bucket is intentionally not fabricated here (see caption in
// RequestAnalyticsSection).
export function computeRequestAnalytics(raw, filters) {
  const { requests } = applyFilters(raw, filters);
  return {
    open: requests.filter((r) => r.status === 'open').length,
    inProgress: requests.filter((r) => r.status === 'demo_pending_payment').length,
    completed: requests.filter((r) => r.status === 'closed').length,
  };
}

export function computeReportAnalytics(raw, filters) {
  const { reports } = applyFilters(raw, filters);
  const open = reports.filter((r) => OPEN_REPORT_STATUSES.includes(r.status)).length;
  const resolved = reports.filter((r) => r.status === 'APPROVED').length;

  const categoryCounts = {};
  reports.forEach((r) => {
    const key = r.category || 'Other';
    categoryCounts[key] = (categoryCounts[key] ?? 0) + 1;
  });
  const categories = Object.entries(categoryCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 7);

  return { open, resolved, categories };
}

export function getCityOptions(raw) {
  const cities = new Set();
  raw.tutors.forEach((t) => { if (t.city) cities.add(t.city); });
  raw.requests.forEach((r) => { if (r.city) cities.add(r.city); });
  return [...cities].sort().map((city) => ({ value: city, label: city }));
}
