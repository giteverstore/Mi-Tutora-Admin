import { PlatformConfigRepository } from '../repositories/platformConfigRepository';
import { logActivity, ACTIVITY_TYPES } from './adminActivityService';

export function getConfig() {
  return PlatformConfigRepository.getConfig();
}

// Reshapes the platformStatus slice already fetched by DashboardRepository.getSummary()
// (a subset of global_config/app) into the four Admin Announcements categories.
// Pure/derived — takes already-fetched data so the dashboard never issues a second
// read of global_config/app just for this widget.
export function getAnnouncementFeed(platformStatus) {
  const ps = platformStatus ?? {};

  const activeAnnouncement = (ps.announcementEnabled && ps.announcementTitle)
    ? {
        title: ps.announcementTitle,
        description: ps.announcementMessage || '',
        severity: 'info',
        statusKey: 'activeAnnouncement',
        updatedAt: ps.updatedAt ?? null,
      }
    : null;

  const scheduledMaintenance = ps.maintenanceMode
    ? {
        title: ps.maintenanceTitle || 'Maintenance in progress',
        description: ps.maintenanceMessage || '',
        severity: 'warning',
        statusKey: 'activeMaintenance',
        updatedAt: ps.updatedAt ?? null,
      }
    : null;

  const upcomingRelease = ps.latestVersionName && ps.latestVersionName !== '—'
    ? {
        title: `Version ${ps.latestVersionName}`,
        description: ps.recommendedVersionCode
          ? `Recommended version code: ${ps.recommendedVersionCode}`
          : '',
        severity: 'info',
        statusKey: 'published',
        updatedAt: ps.updatedAt ?? null,
      }
    : null;

  // Known Issues has no backing field in global_config/app yet — always empty
  // until that data source exists. The widget renders its own empty state.
  const knownIssues = [];

  return { activeAnnouncement, scheduledMaintenance, upcomingRelease, knownIssues };
}

// sectionKey identifies which config section changed (see SECTION_DEFAULTS keys).
// Announcement publication is logged as its own activity type; all other sections
// fall back to a generic "Platform Config Changed" entry.
export async function updateSection(fields, sectionKey) {
  await PlatformConfigRepository.updateSection(fields);

  const logFailed = (err) => console.error('[adminActivityService] logActivity failed:', err);

  if (sectionKey === 'announcement' && fields.announcementEnabled) {
    logActivity(ACTIVITY_TYPES.ANNOUNCEMENT_PUBLISHED, `Announcement published: "${fields.announcementTitle || ''}"`, {
      entityType: 'platform_config',
      entityId: 'app',
      entityName: fields.announcementTitle ?? null,
    }).catch(logFailed);
  } else {
    logActivity(ACTIVITY_TYPES.PLATFORM_CONFIG_CHANGED, `Platform configuration updated (${sectionKey || 'general'})`, {
      entityType: 'platform_config',
      entityId: 'app',
      entityName: sectionKey ?? null,
    }).catch(logFailed);
  }
}
