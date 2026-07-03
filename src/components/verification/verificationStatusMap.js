// Maps this domain's raw status values to the generic vocabulary keys
// StatusChip already understands (see components/management/StatusChip.jsx).

export const DOC_STATUS_KEY = {
  verified: 'verified',
  pending: 'pending',
  rejected: 'rejected',
  not_submitted: 'notSubmitted',
};

export const CASE_STATUS_KEY = {
  pending: 'pending',
  approved: 'approved',
  rejected: 'rejected',
  needs_reupload: 'needsReupload',
};
