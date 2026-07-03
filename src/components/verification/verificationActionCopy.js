export const VERIFICATION_ACTION_COPY = {
  approved: {
    title: 'Approve this verification?',
    description: 'The tutor will be marked as verified and gain full marketplace visibility.',
    confirmLabel: 'Approve',
    confirmColor: 'success',
  },
  rejected: {
    title: 'Reject this verification?',
    description: 'The tutor will be notified that their verification was rejected. They may resubmit later.',
    confirmLabel: 'Reject',
    confirmColor: 'error',
  },
  needs_reupload: {
    title: 'Request a document re-upload?',
    description: 'The tutor will be asked to re-upload one or more documents before verification can continue.',
    confirmLabel: 'Request Re-upload',
    confirmColor: 'warning',
  },
};
