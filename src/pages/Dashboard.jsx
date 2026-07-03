import { useNavigate } from 'react-router-dom';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';

import RefreshIcon from '@mui/icons-material/Refresh';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import Groups2OutlinedIcon from '@mui/icons-material/Groups2Outlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';

import PageHeader from '../components/common/PageHeader';
import MetricCard from '../components/dashboard/MetricCard';
import SectionCard from '../components/dashboard/SectionCard';
import OperationsWidget from '../components/dashboard/OperationsWidget';
import QuickActionGrid from '../components/dashboard/QuickActionGrid';
import SystemStatusCard from '../components/dashboard/SystemStatusCard';
import AlertsWidget from '../components/dashboard/AlertsWidget';
import SlaWidget from '../components/dashboard/SlaWidget';
import OperationalGoals from '../components/dashboard/OperationalGoals';
import RevenuePlaceholder from '../components/dashboard/RevenuePlaceholder';
import RecentlyViewedPanel from '../components/dashboard/RecentlyViewedPanel';
import ExecutiveNotes from '../components/dashboard/ExecutiveNotes';
import DashboardSection from '../components/dashboard/DashboardSection';
import { useDashboard } from '../hooks/useDashboard';
import { formatNumber } from '../utils/format';
import dayjs from '../utils/dayjs';

const PRIORITY_COLOR = { critical: 'error', high: 'warning', medium: 'info', low: 'default' };

const QUICK_ACTIONS = [
  { id: 'verify',   label: 'Approve Verifications', icon: VerifiedOutlinedIcon,        href: '/verification',         color: 'success'  },
  { id: 'reports',  label: 'Review Reports',         icon: AssessmentOutlinedIcon,       href: '/reports',              color: 'error'    },
  { id: 'pricing',  label: 'Marketplace Pricing',    icon: AttachMoneyOutlinedIcon,      href: '/marketplace-pricing',  color: 'secondary'},
  { id: 'settings', label: 'Platform Settings',      icon: SettingsOutlinedIcon,         href: '/settings',             color: 'primary'  },
  { id: 'announce', label: 'Announcements',          icon: CampaignOutlinedIcon,         href: '/settings',             color: 'warning'  },
  { id: 'tutors',   label: 'Tutor Search',           icon: SchoolOutlinedIcon,           href: '/tutors',               color: 'primary'  },
  { id: 'families', label: 'Family Search',          icon: FamilyRestroomOutlinedIcon,   href: '/families',             color: 'info'     },
];

function FlagRow({ label, enabled }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', py: 0.625 }}>
      {enabled
        ? <CheckCircleOutlineIcon sx={{ fontSize: 16, color: 'success.main' }} />
        : <CancelOutlinedIcon sx={{ fontSize: 16, color: 'error.main' }} />}
      <Typography variant="body2">{label}</Typography>
    </Stack>
  );
}

function CategoryBar({ name, count, max }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <Box sx={{ mb: 1.5 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="body2">{name}</Typography>
        <Typography variant="body2" fontWeight={600}>{count}</Typography>
      </Stack>
      <LinearProgress variant="determinate" value={pct} sx={{ height: 6, borderRadius: 3 }} />
    </Box>
  );
}

function TodayStatCell({ icon: Icon, label, value, color = 'primary', loading }) {
  return (
    <Stack spacing={0.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
      <Box
        sx={(theme) => ({
          width: 36,
          height: 36,
          borderRadius: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: (theme.palette[color] ?? theme.palette.primary).main,
          color: 'white',
        })}
      >
        <Icon sx={{ fontSize: 18 }} />
      </Box>
      <Typography variant="h5" fontWeight={700}>
        {loading ? '—' : formatNumber(value ?? 0)}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.3 }}>
        {label}
      </Typography>
    </Stack>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const { data, loading, error, lastUpdated, refreshing, refresh } = useDashboard();

  const m = data?.metrics;
  const today = data?.today;
  const ops = data?.operationsHealth;
  const mkt = data?.marketplace;
  const ps = data?.platformStatus;
  const sla = data?.sla;

  const lastUpdatedStr = lastUpdated
    ? `Updated ${dayjs(lastUpdated).fromNow()}`
    : '';

  return (
    <>
      <PageHeader
        title="Executive Dashboard"
        breadcrumbs={[{ label: 'Dashboard' }]}
        action={
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            {lastUpdatedStr && (
              <Typography variant="caption" color="text.secondary">
                {lastUpdatedStr}
              </Typography>
            )}
            <Tooltip title="Refresh dashboard">
              <span>
                <IconButton
                  size="small"
                  onClick={refresh}
                  disabled={loading || refreshing}
                  color="primary"
                >
                  <RefreshIcon fontSize="small" sx={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        }
      />

      {(loading || refreshing) && <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} action={<Button size="small" onClick={refresh}>Retry</Button>}>
          Failed to load dashboard data. {error.message}
        </Alert>
      )}

      {!loading && ps?.maintenanceMode && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Platform is currently in <strong>Maintenance Mode</strong>. The app is unavailable to users.
        </Alert>
      )}

      {!loading && ps?.announcementEnabled && ps?.announcementTitle && (
        <Alert severity="info" icon={<CampaignOutlinedIcon />} sx={{ mb: 3 }}>
          Active announcement: <strong>{ps.announcementTitle}</strong>
        </Alert>
      )}

      {/* ── SECTION 0: EXECUTIVE ALERTS ─────────────────────────────── */}
      <DashboardSection title="Executive Alerts" subtitle="Real-time platform health and action items">
        <AlertsWidget data={data} loading={loading} />
      </DashboardSection>

      {/* ── SECTION 1: TOP METRICS ──────────────────────────────────── */}
      <DashboardSection
        title="Platform Metrics"
        subtitle="Live counts across all collections"
        action={
          <Typography variant="caption" color="text.secondary">
            Click a card to navigate
          </Typography>
        }
      >
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={SchoolOutlinedIcon}           label="Total Tutors"           value={m ? formatNumber(m.totalTutors) : null}          color="primary"   href="/tutors"        loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={VerifiedOutlinedIcon}         label="Verified Tutors"         value={m ? formatNumber(m.verifiedTutors) : null}       color="success"   href="/tutors"        loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={HourglassEmptyOutlinedIcon}   label="Pending Verifications"   value={m ? formatNumber(m.pendingVerifications) : null}  color="warning"   href="/verification"  loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={BlockOutlinedIcon}            label="Suspended Tutors"        value={m ? formatNumber(m.suspendedTutors) : null}      color="error"     href="/tutors"        loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={FamilyRestroomOutlinedIcon}   label="Families"                value={m ? formatNumber(m.totalFamilies) : null}        color="info"      href="/families"      loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={Groups2OutlinedIcon}          label="Students"                value={m ? formatNumber(m.totalStudents) : null}        color="secondary"  href="/students"      loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={AssignmentOutlinedIcon}       label="Open Requests"           value={m ? formatNumber(m.openRequests) : null}         color="primary"                         loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={ArticleOutlinedIcon}          label="Total Applications"      value={m ? formatNumber(m.totalApplications) : null}    color="info"                            loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={EventAvailableOutlinedIcon}   label="Active Demos"            value={m ? formatNumber(m.activeDemos) : null}          color="warning"                         loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={MenuBookOutlinedIcon}         label="Live Tuition"            value={m ? formatNumber(m.liveTuition) : null}          color="success"                         loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard icon={ReportProblemOutlinedIcon}    label="Open Reports"            value={m ? formatNumber(m.openReports) : null}          color="error"     href="/reports"       loading={loading && !m} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <MetricCard
              icon={SettingsOutlinedIcon}
              label="Platform Status"
              value={ps ? (ps.maintenanceMode ? 'Maintenance' : ps.appEnabled ? 'Online' : 'Disabled') : null}
              color={ps?.maintenanceMode ? 'warning' : ps?.appEnabled ? 'success' : 'error'}
              href="/settings"
              loading={loading && !m}
            />
          </Grid>
        </Grid>
      </DashboardSection>

      {/* ── SECTION 2: TODAY'S OPERATIONS ───────────────────────────── */}
      <DashboardSection title="Today's Activity" subtitle={`Activity on ${dayjs().format('MMMM D, YYYY')}`}>
        <SectionCard contentSx={{ py: 2 }}>
          <Grid container spacing={2} sx={{ textAlign: 'center' }}>
            {[
              { icon: PersonAddAltOutlinedIcon,    label: 'New Tutors',      value: today?.newTutors,       color: 'primary'   },
              { icon: Groups2OutlinedIcon,         label: 'New Students',    value: today?.newStudents,     color: 'secondary' },
              { icon: AssignmentOutlinedIcon,      label: 'New Requests',    value: today?.newRequests,     color: 'info'      },
              { icon: ReportProblemOutlinedIcon,   label: 'Reports Filed',   value: today?.newReports,      color: 'error'     },
              { icon: EventAvailableOutlinedIcon,  label: 'Scheduled Demos', value: today?.scheduledDemos,  color: 'warning'   },
              { icon: TodayOutlinedIcon,           label: 'Pending Queue',   value: m?.pendingVerifications, color: 'warning'  },
            ].map(({ icon, label, value, color }) => (
              <Grid key={label} size={{ xs: 6, sm: 4, md: 2 }}>
                <TodayStatCell icon={icon} label={label} value={value} color={color} loading={loading && !today} />
              </Grid>
            ))}
          </Grid>
        </SectionCard>
      </DashboardSection>

      {/* ── SECTION 3: OPERATIONS HEALTH ────────────────────────────── */}
      <DashboardSection title="Operations Health" subtitle="Items requiring admin attention">
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 4 }}>
            <OperationsWidget
              title="Pending Verification Queue"
              items={ops?.pendingVerifList ?? []}
              loading={loading && !ops}
              viewAllHref="/verification"
              emptyText="No pending verifications"
              renderItem={(tutor) => (
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                  onClick={() => navigate(`/verification/${tutor.id}`)}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>{tutor.name || 'Unnamed Tutor'}</Typography>
                    <Typography variant="caption" color="text.secondary">{tutor.category || 'Category unknown'}</Typography>
                  </Box>
                  <Chip label="Pending" size="small" color="warning" variant="outlined" />
                </Stack>
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <OperationsWidget
              title="Open Reports"
              items={ops?.openReportsList ?? []}
              loading={loading && !ops}
              viewAllHref="/reports"
              emptyText="No open reports"
              renderItem={(report) => (
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                  onClick={() => navigate(`/reports/${report.id}`)}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600} noWrap>{report.trackingId}</Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>{report.category || 'Uncategorized'}</Typography>
                  </Box>
                  <Chip label={report.priority} size="small" color={PRIORITY_COLOR[report.priority] ?? 'default'} variant="outlined" />
                </Stack>
              )}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <SectionCard title="Tutor Activity" contentSx={{ pt: 0.5, pb: 1 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, mt: 0.5 }}>
                Recently Registered (last 7 days)
              </Typography>
              {(loading && !ops)
                ? [1, 2, 3].map((i) => <Box key={i} sx={{ py: 0.75 }}><Typography variant="body2"><Box component="span" sx={{ opacity: 0 }}>placeholder</Box></Typography></Box>)
                : (ops?.recentTutors?.length ?? 0) === 0
                  ? <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>None in last 7 days</Typography>
                  : ops.recentTutors.map((t) => (
                      <Stack key={t.id} direction="row" spacing={1} sx={{ alignItems: 'center', py: 0.5, cursor: 'pointer' }} onClick={() => navigate(`/tutors/${t.id}`)}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="body2" noWrap>{t.name || 'Unnamed'}</Typography>
                          <Typography variant="caption" color="text.secondary">{t.category} · {t.city}</Typography>
                        </Box>
                      </Stack>
                    ))
              }
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Recently Suspended Tutors
              </Typography>
              {(loading && !ops)
                ? null
                : (ops?.suspendedTutorsList?.length ?? 0) === 0
                  ? <Typography variant="body2" color="text.secondary">None suspended</Typography>
                  : ops.suspendedTutorsList.map((t) => (
                      <Stack key={t.id} direction="row" spacing={1} sx={{ alignItems: 'center', py: 0.5, cursor: 'pointer' }} onClick={() => navigate(`/tutors/${t.id}`)}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="body2" noWrap>{t.name || 'Unnamed'}</Typography>
                          <Typography variant="caption" color="text.secondary">{t.category}</Typography>
                        </Box>
                        <Chip label="Suspended" size="small" color="error" variant="outlined" />
                      </Stack>
                    ))
              }
            </SectionCard>
          </Grid>
        </Grid>
      </DashboardSection>

      {/* ── SECTION 4: SLA + OPERATIONAL GOALS ──────────────────────── */}
      <DashboardSection title="SLA & Operational Goals" subtitle="Turnaround times and today's progress targets">
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <SlaWidget sla={sla} loading={loading} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <OperationalGoals data={data} loading={loading} />
          </Grid>
        </Grid>
      </DashboardSection>

      {/* ── SECTION 5: MARKETPLACE OVERVIEW ─────────────────────────── */}
      <DashboardSection title="Marketplace Overview" subtitle="Supply, demand and matching activity">
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 5 }}>
            <SectionCard title="Marketplace Summary">
              {[
                { label: 'Open Tuition Requests',        value: mkt?.openRequests },
                { label: 'Total Applications',           value: mkt?.totalApplications },
                { label: 'Avg Applications per Request', value: mkt?.avgAppsPerRequest },
                { label: 'Active Demos in Progress',     value: mkt?.activeDemos },
                { label: 'Live Tuitions Running',        value: mkt?.liveTuition },
              ].map(({ label, value }) => (
                <Stack key={label} direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', py: 0.875 }}>
                  <Typography variant="body2" color="text.secondary">{label}</Typography>
                  <Typography variant="body2" fontWeight={700}>
                    {(loading && !mkt) ? '—' : formatNumber(value ?? 0)}
                  </Typography>
                </Stack>
              ))}
              <Divider sx={{ mt: 1, mb: 1.5 }} />
              <Typography variant="caption" color="text.secondary">
                Demo conversion rate is a placeholder until payment integration is complete.
              </Typography>
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <SectionCard title="Most Requested Categories" subtitle="From open tuition requests">
              {(loading && !mkt) ? (
                [1, 2, 3, 4, 5].map((i) => (
                  <Box key={i} sx={{ mb: 1.5 }}>
                    <LinearProgress variant="indeterminate" sx={{ height: 6, borderRadius: 3 }} />
                  </Box>
                ))
              ) : (mkt?.topCategories?.length ?? 0) === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No open requests to analyze</Typography>
              ) : (
                (() => {
                  const max = mkt.topCategories[0]?.count ?? 1;
                  return mkt.topCategories.map(({ name, count }) => (
                    <CategoryBar key={name} name={name} count={count} max={max} />
                  ));
                })()
              )}
            </SectionCard>
          </Grid>
        </Grid>
      </DashboardSection>

      {/* ── SECTION 6: REVENUE PLACEHOLDERS ─────────────────────────── */}
      <DashboardSection title="Revenue" subtitle="Payment gateway integration placeholder">
        <RevenuePlaceholder />
      </DashboardSection>

      {/* ── SECTION 7: PLATFORM STATUS ──────────────────────────────── */}
      <DashboardSection title="Platform Status" subtitle="Configuration from Platform Control Center">
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 5 }}>
            <SectionCard title="App Status">
              {[
                { label: 'App Enabled',          value: ps ? (ps.appEnabled ? 'Yes' : 'No') : '—',                    ok: ps?.appEnabled !== false },
                { label: 'Maintenance Mode',     value: ps ? (ps.maintenanceMode ? 'Active' : 'Off') : '—',           ok: !ps?.maintenanceMode },
                { label: 'Minimum Version Code', value: ps ? String(ps.minSupportedVersionCode) : '—',                ok: true },
                { label: 'Latest Version Name',  value: ps?.latestVersionName ?? '—',                                 ok: true },
                { label: 'Announcement Banner',  value: ps ? (ps.announcementEnabled ? 'Active' : 'Off') : '—',       ok: true },
              ].map(({ label, value, ok }) => (
                <Stack key={label} direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', py: 0.875 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    {ok
                      ? <CheckCircleOutlineIcon sx={{ fontSize: 16, color: 'success.main' }} />
                      : <CancelOutlinedIcon sx={{ fontSize: 16, color: 'error.main' }} />}
                    <Typography variant="body2" color="text.secondary">{label}</Typography>
                  </Stack>
                  <Typography variant="body2" fontWeight={600}>{(loading && !ps) ? '—' : value}</Typography>
                </Stack>
              ))}
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <SectionCard title="Feature Flags">
              {ps?.featureFlags ? (
                Object.entries(ps.featureFlags).map(([key, enabled]) => (
                  <FlagRow key={key} label={key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())} enabled={enabled} />
                ))
              ) : (
                [1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <Box key={i} sx={{ py: 0.625 }}><Typography variant="body2" color="text.disabled">Loading…</Typography></Box>
                ))
              )}
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <SectionCard title="Marketplace Pricing">
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                Managed in Marketplace Pricing. Click below to review active tiers.
              </Typography>
              <Button variant="outlined" size="small" startIcon={<AttachMoneyOutlinedIcon />} onClick={() => navigate('/marketplace-pricing')} fullWidth>
                Open Pricing
              </Button>
            </SectionCard>
          </Grid>
        </Grid>
      </DashboardSection>

      {/* ── SECTION 8: QUICK ACTIONS ────────────────────────────────── */}
      <DashboardSection title="Quick Actions" subtitle="Jump directly to the most common admin tasks">
        <QuickActionGrid actions={QUICK_ACTIONS} />
      </DashboardSection>

      {/* ── SECTION 9: RECENTLY VIEWED + EXECUTIVE NOTES ────────────── */}
      <DashboardSection title="Workspace" subtitle="Recently visited entities and session notes">
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <RecentlyViewedPanel maxVisible={10} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <ExecutiveNotes />
          </Grid>
        </Grid>
      </DashboardSection>

      {/* ── SECTION 10: SYSTEM HEALTH ───────────────────────────────── */}
      <DashboardSection title="System Health" subtitle="Runtime environment and session status" sx={{ mb: 0 }}>
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <SystemStatusCard lastUpdated={lastUpdated} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <SectionCard title="Build Info">
              {[
                { label: 'Build Version',    value: import.meta.env.VITE_APP_VERSION ?? '0.0.0' },
                { label: 'Environment',      value: import.meta.env.MODE ?? 'development' },
                { label: 'Firebase Project', value: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '—' },
                { label: 'Auto Refresh',     value: 'Every 60 seconds' },
                { label: 'Dashboard Reads',  value: '27 parallel Firestore reads' },
              ].map(({ label, value }) => (
                <Stack key={label} direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', py: 0.875 }}>
                  <Typography variant="body2" color="text.secondary">{label}</Typography>
                  <Typography variant="body2" fontWeight={600}>{value}</Typography>
                </Stack>
              ))}
            </SectionCard>
          </Grid>
        </Grid>
      </DashboardSection>
    </>
  );
}

export default Dashboard;
